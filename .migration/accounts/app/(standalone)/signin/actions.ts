"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { isBlocked } from "@/lib/access";
import { getUser, isUnknownStaff } from "@/lib/iam";
import { CODE_MINUTES, discardCode, issueCode, normaliseEmail, sendCode } from "@/lib/signin";

export type CodeState = { step: "email" | "code"; email?: string; message?: string; error?: string };

async function send(email: string): Promise<CodeState> {
  const sent: CodeState = {
    step: "code",
    email,
    message: `If ${email} can sign in here, a code is on its way. It works for ${CODE_MINUTES} minutes.`,
  };
  // Anyone outside PineBrook may sign in and starts as a guest. Suspended and blocked addresses get no code, and the
  // reply is the same either way, so the form does not reveal who has been locked out.
  try {
    if (isBlocked(email) || (await getUser(email))?.suspended) return sent;
    // Staff accounts are added by an admin first. Returning no email empties the box for another try.
    if (await isUnknownStaff(email)) {
      return { step: "email", error: `There is no PineBrook account for ${email}. Check the spelling, or ask an admin to add you.` };
    }
    // Null while the last code is under a minute old, or after this hour's sends: that code still works.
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

/** One action for the whole form; the submit button's intent says which step ran. */
export async function codeStep(_: CodeState, form: FormData): Promise<CodeState> {
  const intent = form.get("intent");
  const email = normaliseEmail(form.get("email"));
  if (intent === "restart") return { step: "email" };
  if (!email) return { step: "email", error: "Enter your email address." };
  if (intent === "send") return send(email);

  const code = String(form.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { step: "code", email, error: "Enter the six-digit code from the email." };
  try {
    await signIn("email-code", { email, code, redirectTo: "/home" });
  } catch (error) {
    // signIn redirects by throwing on success, so only Auth.js's own errors mean a refused code.
    if (error instanceof AuthError) {
      return { step: "code", email, error: "That code is wrong or has expired. Use the latest email, or send a new code." };
    }
    throw error;
  }
  return { step: "code", email };
}
