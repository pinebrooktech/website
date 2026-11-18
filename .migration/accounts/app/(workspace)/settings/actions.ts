"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MODULES, MODULE_IDS, ROLE_NAME, isSuperadmin, type ModuleState } from "@/lib/access";
import { record } from "@/lib/audit";
import { saveModules } from "@/lib/modules";
import { Refusal, actorOf, requirePermission } from "@/lib/session";

const back = (query: Record<string, string>): never => redirect(`/settings?${new URLSearchParams(query)}`);

/** Saves every module's switch and roles at once. Only the superadmin, while an admin, may. */
export async function saveModuleSettings(form: FormData) {
  let user;
  try {
    user = await requirePermission("settings", "Only the superadmin can change settings.");
  } catch (error) {
    if (error instanceof Refusal) back({ error: error.message });
    throw error;
  }
  if (!isSuperadmin(user!.email)) {
    await record(actorOf(user!), "access.denied", "settings", { kind: "action", reason: "not superadmin" });
    back({ error: "Only the superadmin can change settings." });
  }
  const next = Object.fromEntries(
    MODULE_IDS.map((id) => [
      id,
      { enabled: form.get(`${id}.enabled`) === "on", roles: MODULES[id].roles.filter((role) => form.get(`${id}.${role}`) === "on") },
    ]),
  ) as ModuleState;
  const changes = await saveModules(next, user!.email);
  for (const change of changes) {
    const describe = (setting: { enabled: boolean; roles: readonly string[] }) =>
      setting.enabled ? (setting.roles.length ? setting.roles.map((role) => ROLE_NAME[role as keyof typeof ROLE_NAME]).join(", ") : "On, for nobody") : "Off";
    await record(actorOf(user!), "settings.module_changed", MODULES[change.id].name, { from: describe(change.from), to: describe(change.to) });
  }
  revalidatePath("/", "layout");
  back({ saved: changes.length ? `Saved. ${changes.map((change) => MODULES[change.id].name).join(", ")} changed.` : "Nothing changed." });
}
