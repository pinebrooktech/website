"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { record } from "@/lib/audit";
import { updateUser } from "@/lib/iam";
import { actorOf, currentUser } from "@/lib/session";

export async function rename(form: FormData) {
  const user = await currentUser();
  if (!user || user.blocked) redirect("/signin");
  const name = String(form.get("name") ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 80);
  if (!name) redirect(`/account?${new URLSearchParams({ error: "Enter the name colleagues should see." })}`);
  if (name !== user.name) {
    await updateUser(user.email, { name }, user.email);
    await record(actorOf(user), "iam.profile_updated", user.email, { name: { from: user.name, to: name } });
  }
  revalidatePath("/", "layout");
  redirect(`/account?${new URLSearchParams({ saved: "Name saved." })}`);
}

export async function leave() {
  await signOut({ redirectTo: "/signin" });
}
