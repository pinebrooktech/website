"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { isBlocked } from "@/lib/access";
import { getUser, isUnknownStaff } from "@/lib/iam";
import { isValidEmailAddress } from "@/lib/email-address";
import { CODE_MINUTES, discardCode, issueCode, sendCode } from "@/lib/signin";
import { headers } from "next/headers";
import { appPath, safeAppPath } from "@/lib/paths";
import { limited } from "@/lib/ratelimit";
import { isTestEmail, testAccount } from "@/lib/test-accounts";

const SENDS_PER_VISITOR = 20;
const SENDS_WINDOW_MS = 10 * 60_000;
const TEST_TRIES_PER_VISITOR = 10;
const TEST_TRIES_WINDOW_MS = 10 * 60_000;

export type CodeState = { step: "email" | "code"; email?: string; message?: string; error?: string };

async function send(email: string): Promise<CodeState> {
  const sent: CodeState = {
    step: "code",
    email,
    message: `If ${email} can sign in here, an OTP is on its way. It works for ${CODE_MINUTES} minutes.`,
  };
  try {
    if (isBlocked(email) || isTestEmail(email) || (await getUser(email))?.suspended) return sent;
    if (await isUnknownStaff(email)) {
      return { step: "email", error: `There is no PineBrook account for ${email}. Check the spelling, or ask an admin to add you.` };
    }
    const code = await issueCode(email);
    if (!code) return sent;
    try {
      await sendCode(email, code);
    } catch (error) {
      console.error("Sign-in code not delivered", error);
      await discardCode(email);
      return { step: "email", email, error: "The code could not be sent. Try again in a minute, or email it@pinebrooktechnologies.com." };
    }
  } catch (error) {
    console.error("Sign-in code not issued", error);
    return { step: "email", email, error: "Sign-in codes are unavailable right now. Email it@pinebrooktechnologies.com for help." };
  }
  return sent;
}

async function redirectTarget(callbackUrl: FormDataEntryValue | null) {
  const host = (await headers()).get("host");
  const proto = host?.startsWith("localhost") || host?.startsWith("127.") ? "http" : ((await headers()).get("x-forwarded-proto") ?? "https");
  return safeAppPath(callbackUrl, appPath("/home"), host ? `${proto}://${host}` : undefined);
}

export async function googleStart(form: FormData) {
  await signIn("google", { redirectTo: await redirectTarget(form.get("callbackUrl")) });
}

export async function codeStep(_: CodeState, form: FormData): Promise<CodeState> {
  const intent = form.get("intent");
  const typed = String(form.get("email") ?? "").trim().toLowerCase();
  const email = isValidEmailAddress(typed) ? typed : null;
  if (intent === "restart") return { step: "email" };
  if (!email && typed) return { step: "email", email: typed, error: "Enter a valid email address, such as name@example.com." };
  if (!email) return { step: "email", error: "Enter your email address." };
  if (intent === "send") {
    if (limited(new Request("http://localhost", { headers: new Headers(await headers()) }), "signin-send", SENDS_PER_VISITOR, SENDS_WINDOW_MS)) {
      return { step: "email", email, error: "Too many requests. Please wait a few minutes and try again." };
    }
    return send(email);
  }

  const code = String(form.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { step: "code", email, error: "Enter the six-digit OTP from the email." };
  if (isTestEmail(email) && limited(new Request("http://localhost", { headers: new Headers(await headers()) }), "signin-test", TEST_TRIES_PER_VISITOR, TEST_TRIES_WINDOW_MS)) {
    return { step: "code", email, error: "Too many attempts. Please wait a few minutes and try again." };
  }
  try {
    await signIn("email-code", { email, code, redirectTo: await redirectTarget(form.get("callbackUrl")) });
  } catch (error) {
    if (error instanceof AuthError) {
      return { step: "code", email, error: "That OTP is wrong or has expired. Use the latest email, or resend it." };
    }
    throw error;
  }
  return { step: "code", email };
}
