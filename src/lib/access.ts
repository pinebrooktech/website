export const staffDomain = () => (process.env.STAFF_EMAIL_DOMAIN || "pinebrooktechnologies.com").trim().toLowerCase().replace(/^@/, "");

export const ROLES = ["guest", "client", "employee", "admin", "super"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_NAME: Record<Role, string> = {
  guest: "Customer · Free",
  client: "Customer · Full",
  employee: "Employee",
  admin: "Admin",
  super: "Super",
};

export const ROLE_NOTE: Record<Role, string> = {
  guest: "A customer on the free plan, with no organisation or one on the Free plan. Sees PineBrook's services, sends requests, takes the DPDPA readiness check and runs three free website scans with the one-page gap report. Asks for full access to move to the Full plan.",
  client: "A customer whose organisation is on the Full plan. Sees their organisation, sends requests, takes the readiness check, runs the DPDPA scanner on their own organisation's websites and reads the DPDPA assessments PineBrook shares with them.",
  employee: "Adds, edits and archives cards, organisations and queries; takes the readiness check; runs the DPDPA scanner and sees every scan; runs DPDPA assessments for client organisations. Cannot delete.",
  admin: "Everything employees do, plus deleting, people and roles, and the audit log.",
  super: "Everything admins do, plus Settings, where modules are turned on and off. Only a super can make another person super.",
};

export const isRole = (value: unknown): value is Role => ROLES.includes(value as Role);

export const ACCOUNT_TYPES = ["customer", "employee", "admin", "super"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];
export const ACCOUNT_NAME: Record<AccountType, string> = { customer: "Customer", employee: "Employee", admin: "Admin", super: "Super" };
export const isAccountType = (value: unknown): value is AccountType => ACCOUNT_TYPES.includes(value as AccountType);
export const isCustomer = (role: Role | null | undefined) => role === "guest" || role === "client";

export const PLANS = ["free", "full"] as const;
export type Plan = (typeof PLANS)[number];
export const PLAN_NAME: Record<Plan, string> = { free: "Free", full: "Full" };
export const isPlan = (value: unknown): value is Plan => PLANS.includes(value as Plan);

const INHERITS: Partial<Record<Role, Role>> = { super: "admin" };
const inherited = (role: Role): Role => INHERITS[role] ?? role;

export const isAdmin = (role: Role | string | null | undefined) => isRole(role) && inherited(role) === "admin";

export const isTeam = (role: Role | string | null | undefined) => role === "employee" || isAdmin(role);

export const SWITCH_ROLES = ACCOUNT_TYPES.filter((type): type is Exclude<AccountType, "super"> => type !== "super");
type SwitchRole = (typeof SWITCH_ROLES)[number];
export const isSwitchRole = (value: unknown): value is SwitchRole => SWITCH_ROLES.includes(value as SwitchRole);

const PERMISSIONS = {
  workflow: ["employee", "admin"],
  "organisations.view": ["employee", "admin"],
  "organisations.edit": ["employee", "admin"],
  readiness: ["guest", "client", "employee", "admin"],
  "dpdpa.scan": ["guest", "client", "employee", "admin"],
  "dpdpa.all": ["employee", "admin"],
  "assessments.view": ["client", "employee", "admin"],
  "assessments.edit": ["employee", "admin"],
  services: ["guest", "client", "employee", "admin"],
  packs: ["guest", "client", "employee", "admin"],
  learn: ["guest"],
  queries: ["employee", "admin"],
  delete: ["admin"],
  members: ["admin"],
  audit: ["admin"],
  authenticator: ["employee", "admin"],
  settings: ["super"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export const MODULES = {
  workflow: { name: "Workflow", note: "The delivery board and its archive.", roles: ["employee", "admin"] },
  organisations: { name: "Organisations", note: "Client organisations and their email domains.", roles: ["employee", "admin"] },
  readiness: {
    name: "Readiness check",
    note: "The DPDPA readiness check: a questionnaire, a preview by area and Connect, which sends it to Queries. Always on, for everyone.",
    roles: ["guest", "client", "employee", "admin"],
  },
  dpdpa: {
    name: "Website scan",
    note: "Website scans and full reports. Guests: three free scans with the one-page gap report. Clients: their own organisation's. Team: every scan.",
    roles: ["guest", "client", "employee", "admin"],
  },
  assessments: {
    name: "Assessments",
    note: "DPDPA assessments the team runs for client organisations: scope, checklist with proof, score and action plan. Clients read their own once shared.",
    roles: ["client", "employee", "admin"],
  },
  services: {
    name: "Services",
    note: "PineBrook's ten services on Home, with Connect and Share a Requirement. Requests land in Queries.",
    roles: ["guest", "client", "employee", "admin"],
  },
  queries: {
    name: "Queries",
    note: "Every request and form: Services, readiness checks and the website. Kept here, never shared.",
    roles: ["employee", "admin"],
  },
} as const satisfies Record<string, { name: string; note: string; roles: readonly Role[] }>;

export type ModuleId = keyof typeof MODULES;
const ALWAYS_ON: readonly ModuleId[] = ["readiness"];
export const isAlwaysOn = (id: ModuleId) => ALWAYS_ON.includes(id);
export const MODULE_IDS = Object.keys(MODULES) as ModuleId[];
export const isModule = (value: unknown): value is ModuleId => typeof value === "string" && value in MODULES;

export type ModuleSetting = { enabled: boolean; roles: Role[] };
export type ModuleState = Record<ModuleId, ModuleSetting>;

export const DEFAULT_MODULES: ModuleState = Object.fromEntries(
  MODULE_IDS.map((id) => [id, { enabled: true, roles: [...MODULES[id].roles] }]),
) as ModuleState;

const PERMISSION_MODULE: Partial<Record<Permission, ModuleId>> = {
  workflow: "workflow",
  "organisations.view": "organisations",
  "organisations.edit": "organisations",
  readiness: "readiness",
  "dpdpa.scan": "dpdpa",
  "dpdpa.all": "dpdpa",
  "assessments.view": "assessments",
  "assessments.edit": "assessments",
  services: "services",
  queries: "queries",
};

export function moduleOn(modules: ModuleState | null | undefined, permission: Permission, role: Role) {
  const id = PERMISSION_MODULE[permission];
  if (!id || !modules || isAlwaysOn(id)) return true;
  const setting = modules[id];
  return setting.enabled && setting.roles.includes(inherited(role));
}

export const hasFullReport = (role: Role, packs: readonly string[]) => role !== "guest" || packs.length > 0;

export function can(role: Role | null | undefined, permission: Permission, modules?: ModuleState | null) {
  if (!role) return false;
  const allowed = PERMISSIONS[permission] as readonly Role[];
  return (allowed.includes(role) || allowed.includes(inherited(role))) && moduleOn(modules, permission, role);
}

const list = (value: string | undefined) =>
  (value ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

export const domainOf = (email: string) => email.toLowerCase().split("@").at(-1) ?? "";

export function isBlocked(email: string | null | undefined) {
  return Boolean(email) && list(process.env.ACCESS_BLOCKED_EMAILS).includes(email!.toLowerCase());
}

export const pinnedEmails = (role: "super" | "admin") => list(role === "super" ? process.env.SUPER_EMAILS : process.env.ADMIN_EMAILS);

export function fixedRole(email: string | null | undefined): "super" | "admin" | null {
  if (!email) return null;
  const address = email.toLowerCase();
  if (pinnedEmails("super").includes(address)) return "super";
  if (pinnedEmails("admin").includes(address)) return "admin";
  return null;
}

export function isRoleSwitcher(email: string | null | undefined) {
  return Boolean(email) && list(process.env.ROLE_SWITCH_EMAILS).includes(email!.toLowerCase());
}

export function initials(name: string | null | undefined, email: string | null | undefined) {
  const words = (name || email?.split("@")[0] || "?").split(/[\s._-]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "?") + (words[1]?.[0] ?? "")).toUpperCase();
}
