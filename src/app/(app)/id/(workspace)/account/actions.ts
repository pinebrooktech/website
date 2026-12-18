"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { ACCOUNT_NAME, isRoleSwitcher, isSwitchRole } from "@/lib/access";
import { record } from "@/lib/audit";
import { updateUser } from "@/lib/iam";
import { actorOf, currentUser } from "@/lib/session";
import { appPath } from "@/lib/paths";

export async function rename(form: FormData) {
  const user = await currentUser();
  if (!user || user.blocked) redirect(appPath("/signin"));
  const name = String(form.get("name") ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 80);
  if (!name) redirect(appPath(`/account?${new URLSearchParams({ error: "Enter the name colleagues should see." })}`));
  if (name !== user.name) {
    await updateUser(user.email, { name }, user.email);
    await record(actorOf(user), "iam.profile_updated", user.email, { name: { from: user.name, to: name } });
  }
  revalidatePath("/", "layout");
  redirect(appPath(`/account?${new URLSearchParams({ saved: "Name saved." })}`));
}

export async function switchRole(form: FormData) {
  const user = await currentUser();
  if (!user || user.blocked) redirect(appPath("/signin"));
  const role = form.get("role");
  if (!isRoleSwitcher(user.email) || user.role === "super" || !isSwitchRole(role)) {
    await record(actorOf(user), "access.denied", "role switch", { kind: "action", asked: String(role ?? "").slice(0, 40) });
    return;
  }
  if (role !== user.account) {
    await updateUser(user.email, { role }, user.email);
    await record({ email: user.email, role }, "iam.role_switched", user.email, { from: ACCOUNT_NAME[user.account], to: ACCOUNT_NAME[role] });
  }
  revalidatePath("/", "layout");
}

export async function leave() {
  await signOut({ redirectTo: appPath("/signin") });
}
