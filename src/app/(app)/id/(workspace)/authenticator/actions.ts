"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { decodeSetupKey, normaliseSetupKey } from "@/lib/authenticator/totp";
import { NAME_MAX, addAccount, removeAccount, setShared, vaultKey } from "@/lib/authenticator/store";
import { sharedWith } from "@/lib/authenticator/scope";
import { Refusal, actorOf, requirePermission } from "@/lib/session";
import { appPath } from "@/lib/paths";

const MAX_KEY_LENGTH = 256;

const back = (query: Record<string, string>): never => redirect(appPath(`/authenticator?${new URLSearchParams(query)}`));

async function guard() {
  try {
    return await requirePermission("authenticator", "Only team members can use the Authenticator.");
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
}

export async function addAuthenticatorAccount(form: FormData) {
  const user = await guard();
  const name = String(form.get("name") ?? "").trim();
  const key = normaliseSetupKey(form.get("secret")).slice(0, MAX_KEY_LENGTH);
  if (!vaultKey()) back({ error: "AUTHENTICATOR_KEY is not set on the server, so nothing can be saved." });
  if (!name || name.length > NAME_MAX) back({ error: `Give the account a name of up to ${NAME_MAX} characters.` });
  const secret = decodeSetupKey(key);
  if (!secret) back({ error: "That is not a valid setup key. Copy the key shown under the QR code, without spaces." });
  await addAccount(name, secret!, user.email);
  await record(actorOf(user), "authenticator.added", name, { shared: false });
  revalidatePath(appPath("/authenticator"));
  back({ saved: `${name} added and private to you. Check its code against the one on the service's setup screen before you finish there.` });
}

export async function setAuthenticatorShare(form: FormData) {
  const user = await guard();
  const id = String(form.get("id") ?? "");
  const shared = form.get("shared") === "true";
  const name = id ? await setShared(id, user.email, shared) : null;
  if (!name) back({ error: "Only the person who added this account can change who sees it." });
  await record(actorOf(user), shared ? "authenticator.shared" : "authenticator.unshared", name!, { scope: sharedWith(user.role) });
  revalidatePath(appPath("/authenticator"));
  back({ saved: shared ? `${name} is now shared with ${sharedWith(user.role).toLowerCase()}.` : `${name} is private to you again.` });
}

export async function removeAuthenticatorAccount(form: FormData) {
  const user = await guard();
  const id = String(form.get("id") ?? "");
  const name = id ? await removeAccount(id, user.email) : null;
  if (!name) back({ error: "Only the person who added this account can remove it." });
  await record(actorOf(user), "authenticator.removed", name!);
  revalidatePath(appPath("/authenticator"));
  back({ saved: `${name} removed.` });
}
