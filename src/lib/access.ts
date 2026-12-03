/**
 * The domain of PineBrook's own people. Nobody on it can sign in until an admin has added them, with a role.
 * Set STAFF_EMAIL_DOMAIN to change it ("example.com", or "@example.com" as people write it). It is separate from
 * DPDP_STAFF_EMAIL_DOMAIN, which the scanner API needs to see in the token and which must match the scanner's own setting.
 */
export const staffDomain = () => (process.env.STAFF_EMAIL_DOMAIN || "pinebrooktechnologies.com").trim().toLowerCase().replace(/^@/, "");

/** From least to most. Super is an admin who also owns Settings. */
export const ROLES = ["guest", "client", "employee", "admin", "super"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_NAME: Record<Role, string> = {
  guest: "Guest",
  client: "Client",
  employee: "Employee",
  admin: "Admin",
  super: "Super",
};

export const ROLE_NOTE: Record<Role, string> = {
  guest: "Sees PineBrook's services, sends requests, takes the DPDPA readiness check and runs three free website scans with a partial report. Asks for full access to become a client.",
  client: "Sees their organisation and the service status, sends requests, takes the readiness check and runs the DPDPA scanner on their own organisation's websites.",
  employee: "Adds, edits and archives cards, monitors, organisations and queries; takes the readiness check; runs the DPDPA scanner and sees every scan. Cannot delete.",
  admin: "Everything employees do, plus deleting, people and roles, and the audit log.",
  super: "Everything admins do, plus Settings, where modules are turned on and off. Only a super can make another person super.",
};

export const isRole = (value: unknown): value is Role => ROLES.includes(value as Role);

/** A role that has everything another has, and more. Whatever admins may do and whichever modules they have, supers do and have too. */
const INHERITS: Partial<Record<Role, Role>> = { super: "admin" };
const inherited = (role: Role): Role => INHERITS[role] ?? role;

/** Admins and supers: those who manage people, delete and read the audit log. */
export const isAdmin = (role: Role | string | null | undefined) => isRole(role) && inherited(role) === "admin";

/** The team: employees and above. */
export const isTeam = (role: Role | string | null | undefined) => role === "employee" || isAdmin(role);

/** What the sidebar's role switch offers. Never super: nobody can climb to it from the sidebar, and a super who stepped down could not climb back. */
export const SWITCH_ROLES = ROLES.filter((role): role is Exclude<Role, "super"> => role !== "super");
export type SwitchRole = (typeof SWITCH_ROLES)[number];
export const isSwitchRole = (value: unknown): value is SwitchRole => SWITCH_ROLES.includes(value as SwitchRole);

/** What each part of the app needs. Views and server actions both check these. */
// The team (employees and admins) adds, edits and archives. Only admins delete, anywhere in the app.
const PERMISSIONS = {
  workflow: ["employee", "admin"],
  uptime: ["employee", "admin"],
  "organisations.view": ["employee", "admin"],
  "organisations.edit": ["employee", "admin"],
  status: ["client", "employee", "admin"],
  data: ["employee", "admin"],
  // Two separate services. Readiness: a questionnaire and a preview by area, for every role; the
  // team also reads everyone's answers in Queries. The DPDPA scanner: clients scan and open full reports of their
  // own organisation's scans; the team sees every scan. A guest has the scanner too, for a few free scans and a
  // partial report (lib/dpdpa/access.ts says how many and what the report leaves out).
  readiness: ["guest", "client", "employee", "admin"],
  "dpdpa.scan": ["guest", "client", "employee", "admin"],
  "dpdpa.all": ["employee", "admin"],
  services: ["guest", "client", "employee", "admin"],
  queries: ["employee", "admin"],
  delete: ["admin"],
  members: ["admin"],
  audit: ["admin"],
  // The one permission an admin does not have. Supers have it, and nobody else can be given it.
  settings: ["super"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

/**
 * Parts of the app a super can turn off in Settings, for everyone or for some roles. A module
 * only narrows what a role may do: it never gives a role more than PERMISSIONS does. Supers follow admins.
 */
export const MODULES = {
  workflow: { name: "Workflow", note: "The delivery board and its archive.", roles: ["employee", "admin"] },
  uptime: { name: "Uptime", note: "Monitors, checks and incidents. Scheduled checks keep running while it is off.", roles: ["employee", "admin"] },
  organisations: { name: "Organisations", note: "Client organisations and their email domains.", roles: ["employee", "admin"] },
  data: { name: "Data view", note: "Read-only views of Postgres databases and CSV files.", roles: ["employee", "admin"] },
  readiness: {
    name: "Readiness check",
    note: "The DPDPA readiness check: a questionnaire, a preview by area and Connect, which sends it to Queries. Always on, for everyone.",
    roles: ["guest", "client", "employee", "admin"],
  },
  dpdpa: {
    name: "Website scan",
    note: "Website scans and full reports. Guests: three free scans with a partial report. Clients: their own organisation's. Team: every scan.",
    roles: ["guest", "client", "employee", "admin"],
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
  status: { name: "Service status", note: "Published monitors and incidents, for clients and the team.", roles: ["client", "employee", "admin"] },
} as const satisfies Record<string, { name: string; note: string; roles: readonly Role[] }>;

export type ModuleId = keyof typeof MODULES;
/** Modules a super cannot turn off or narrow: on for every role that has the permission, whatever Settings holds. */
export const ALWAYS_ON: readonly ModuleId[] = ["readiness"];
export const isAlwaysOn = (id: ModuleId) => ALWAYS_ON.includes(id);
export const MODULE_IDS = Object.keys(MODULES) as ModuleId[];
export const isModule = (value: unknown): value is ModuleId => typeof value === "string" && value in MODULES;

/** Each module: on or off, and the roles that may use it while it is on. */
export type ModuleSetting = { enabled: boolean; roles: Role[] };
export type ModuleState = Record<ModuleId, ModuleSetting>;

export const DEFAULT_MODULES: ModuleState = Object.fromEntries(
  MODULE_IDS.map((id) => [id, { enabled: true, roles: [...MODULES[id].roles] }]),
) as ModuleState;

const PERMISSION_MODULE: Partial<Record<Permission, ModuleId>> = {
  workflow: "workflow",
  uptime: "uptime",
  "organisations.view": "organisations",
  "organisations.edit": "organisations",
  data: "data",
  readiness: "readiness",
  "dpdpa.scan": "dpdpa",
  "dpdpa.all": "dpdpa",
  services: "services",
  queries: "queries",
  status: "status",
};

/** Whether the module behind a permission is on for this role. Permissions outside any module always are. */
export function moduleOn(modules: ModuleState | null | undefined, permission: Permission, role: Role) {
  const id = PERMISSION_MODULE[permission];
  if (!id || !modules || isAlwaysOn(id)) return true;
  const setting = modules[id];
  return setting.enabled && setting.roles.includes(inherited(role));
}

/** Whether a role may do something. Pass the module settings wherever they are known. */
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

/** Locked out at once, whatever their role. Sessions last up to 400 days, so this is the emergency brake. */
export function isBlocked(email: string | null | undefined) {
  return Boolean(email) && list(process.env.ACCESS_BLOCKED_EMAILS).includes(email!.toLowerCase());
}

/** The addresses an environment variable pins to a role: SUPER_EMAILS to super, ADMIN_EMAILS to admin. */
export const pinnedEmails = (role: "super" | "admin") => list(role === "super" ? process.env.SUPER_EMAILS : process.env.ADMIN_EMAILS);

/**
 * The role an address is pinned to, if any. Pinned accounts cannot be demoted, suspended or removed from
 * the app, so nobody can lock the workspace. SUPER_EMAILS is how the first super exists: after that, supers make supers.
 */
export function fixedRole(email: string | null | undefined): "super" | "admin" | null {
  if (!email) return null;
  const address = email.toLowerCase();
  if (pinnedEmails("super").includes(address)) return "super";
  if (pinnedEmails("admin").includes(address)) return "admin";
  return null;
}

/**
 * People who can switch their own role from the sidebar, to see the app as each role does. Nobody by
 * default: it is opt-in through ROLE_SWITCH_EMAILS. They sign in without being added first, and
 * ADMIN_EMAILS does not pin their role. The switch only reaches roles below super (SWITCH_ROLES).
 */
export function isRoleSwitcher(email: string | null | undefined) {
  return Boolean(email) && list(process.env.ROLE_SWITCH_EMAILS).includes(email!.toLowerCase());
}

export function initials(name: string | null | undefined, email: string | null | undefined) {
  const words = (name || email?.split("@")[0] || "?").split(/[\s._-]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "?") + (words[1]?.[0] ?? "")).toUpperCase();
}
