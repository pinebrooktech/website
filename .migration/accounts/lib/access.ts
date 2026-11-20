/** Accounts on this domain start as employees the first time they sign in. */
export const STAFF_DOMAIN = "pinebrooktechnologies.com";

export const ROLES = ["guest", "client", "employee", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_NAME: Record<Role, string> = {
  guest: "Guest",
  client: "Client",
  employee: "Employee",
  admin: "Admin",
};

export const ROLE_NOTE: Record<Role, string> = {
  guest: "Sees PineBrook's services, sends requests and takes the DPDPA readiness check.",
  client: "Sees their organisation and the service status, sends requests, takes the readiness check and runs the DPDPA scanner on their own organisation's websites.",
  employee: "Adds, edits and archives cards, monitors, organisations and queries; runs the DPDPA scanner and sees every scan. Cannot delete.",
  admin: "Everything employees do, plus deleting, people and roles, and the audit log.",
};

export const isRole = (value: unknown): value is Role => ROLES.includes(value as Role);

/** What each part of the app needs. Views and server actions both check these. */
// The team (employees and admins) adds, edits and archives. Only admins delete, anywhere in the app.
const PERMISSIONS = {
  workflow: ["employee", "admin"],
  uptime: ["employee", "admin"],
  "organisations.view": ["employee", "admin"],
  "organisations.edit": ["employee", "admin"],
  status: ["client", "employee", "admin"],
  data: ["employee", "admin"],
  // Two separate services. Readiness: a questionnaire and a preview by area, for guests and clients; the
  // team reads the answers in Queries. The DPDPA scanner: clients scan and open full reports of their
  // own organisation's scans; the team sees every scan.
  readiness: ["guest", "client"],
  "dpdpa.scan": ["client", "employee", "admin"],
  "dpdpa.all": ["employee", "admin"],
  services: ["guest", "client", "employee", "admin"],
  queries: ["employee", "admin"],
  delete: ["admin"],
  members: ["admin"],
  audit: ["admin"],
  settings: ["admin"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

/**
 * Parts of the app the superadmin can turn off in Settings, for everyone or for some roles. A module
 * only narrows what a role may do: it never gives a role more than PERMISSIONS does.
 */
export const MODULES = {
  workflow: { name: "Workflow", note: "The delivery board and its archive.", roles: ["employee", "admin"] },
  uptime: { name: "Uptime", note: "Monitors, checks and incidents. Scheduled checks keep running while it is off.", roles: ["employee", "admin"] },
  organisations: { name: "Organisations", note: "Client organisations and their email domains.", roles: ["employee", "admin"] },
  data: { name: "Data view", note: "Read-only views of Postgres databases and CSV files.", roles: ["employee", "admin"] },
  readiness: {
    name: "Readiness",
    note: "The DPDPA readiness check: a questionnaire, a preview by area and Connect, which sends it to Queries.",
    roles: ["guest", "client"],
  },
  dpdpa: {
    name: "DPDPA scanner",
    note: "Website scans and full reports. Clients: their own organisation's. Team: every scan.",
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
  status: { name: "Service status", note: "Published monitors and incidents, for clients and the team.", roles: ["client", "employee", "admin"] },
} as const satisfies Record<string, { name: string; note: string; roles: readonly Role[] }>;

export type ModuleId = keyof typeof MODULES;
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
  if (!id || !modules) return true;
  const setting = modules[id];
  return setting.enabled && setting.roles.includes(role);
}

/** Whether a role may do something. Pass the module settings wherever they are known. */
export function can(role: Role | null | undefined, permission: Permission, modules?: ModuleState | null) {
  return Boolean(role) && (PERMISSIONS[permission] as readonly Role[]).includes(role!) && moduleOn(modules, permission, role!);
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

/** Always admins: ADMIN_EMAILS and the superadmin. They cannot be demoted or suspended from the app, so nobody can lock the workspace. */
export function isFixedAdmin(email: string | null | undefined) {
  return Boolean(email) && (isSuperadmin(email) || list(process.env.ADMIN_EMAILS).includes(email!.toLowerCase()));
}

/**
 * People who can switch their own role from the sidebar, to see the app as each role does. Nobody by
 * default: it is opt-in through ROLE_SWITCH_EMAILS. They sign in without being added first, and
 * ADMIN_EMAILS does not pin their role.
 */
export function isRoleSwitcher(email: string | null | undefined) {
  return Boolean(email) && list(process.env.ROLE_SWITCH_EMAILS).includes(email!.toLowerCase());
}

/** The one superadmin. Not configurable: nobody else can be given Settings. */
export const SUPERADMIN_EMAIL = "cloud@pinebrooktechnologies.com";

/**
 * The superadmin owns Settings, where modules are turned on and off. They are always an admin, sign
 * in without being added first, and cannot be changed, suspended or removed from the app.
 */
export function isSuperadmin(email: string | null | undefined) {
  return Boolean(email) && email!.toLowerCase() === SUPERADMIN_EMAIL;
}

export function initials(name: string | null | undefined, email: string | null | undefined) {
  const words = (name || email?.split("@")[0] || "?").split(/[\s._-]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "?") + (words[1]?.[0] ?? "")).toUpperCase();
}
