"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { record } from "@/lib/audit";
import { decodeSetupKey, normaliseSetupKey } from "@/lib/authenticator/totp";
import { NAME_MAX, addAccount, removeAccount, vaultKey } from "@/lib/authenticator/store";
import { Refusal, actorOf, requirePermission } from "@/lib/session";
import { appPath } from "@/lib/paths";

const MAX_KEY_LENGTH = 256;

const back = (query: Record<string, string>): never => redirect(appPath(`/authenticator?${new URLSearchParams(query)}`));

export async function addAuthenticatorAccount(form: FormData) {
  let user;
  try {
    user = await requirePermission("authenticator", "Only admins can add authenticator accounts.");
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
  const name = String(form.get("name") ?? "").trim();
  const key = normaliseSetupKey(form.get("secret")).slice(0, MAX_KEY_LENGTH);
  if (!vaultKey()) back({ error: "AUTHENTICATOR_KEY is not set on the server, so nothing can be saved." });
  if (!name || name.length > NAME_MAX) back({ error: `Give the account a name of up to ${NAME_MAX} characters.` });
  const secret = decodeSetupKey(key);
  if (!secret) back({ error: "That is not a valid setup key. Copy the key shown under the QR code, without spaces." });
  await addAccount(name, secret!, user!.email);
  await record(actorOf(user!), "authenticator.added", name);
  revalidatePath(appPath("/authenticator"));
  back({ saved: `${name} added. Check its code against the one on the service's setup screen before you finish there.` });
}

export async function removeAuthenticatorAccount(form: FormData) {
  let user;
  try {
    user = await requirePermission("authenticator", "Only admins can remove authenticator accounts.");
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
  const id = String(form.get("id") ?? "");
  const name = id ? await removeAccount(id) : null;
  if (!name) back({ error: "That account is already gone." });
  await record(actorOf(user!), "authenticator.removed", name!);
  revalidatePath(appPath("/authenticator"));
  back({ saved: `${name} removed.` });
}
