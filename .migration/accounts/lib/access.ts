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
  guest: "Signed in, waiting for access. Sees PineBrook's services until an admin gives them a role.",
  client: "Sees their organisation, the service status, and a summary of DPDPA scans of their own sites.",
  employee: "Adds, edits and archives cards, monitors and organisations; runs DPDPA scans with full reports. Cannot delete.",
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
  // The DPDPA scanner: clients see a partial report of their own sites; the team sees everything and scans.
  dpdpa: ["client", "employee", "admin"],
  "dpdpa.full": ["employee", "admin"],
  services: ["guest", "client", "employee", "admin"],
  delete: ["admin"],
  members: ["admin"],
  audit: ["admin"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role | null | undefined, permission: Permission) {
  return Boolean(role) && (PERMISSIONS[permission] as readonly Role[]).includes(role!);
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

/** Always admins. They cannot be demoted or suspended from the app, so nobody can lock the workspace. */
export function isFixedAdmin(email: string | null | undefined) {
  return Boolean(email) && list(process.env.ADMIN_EMAILS).includes(email!.toLowerCase());
}

/**
 * People who can switch their own role from the sidebar, to see the app as each role does.
 * They sign in without being added first, and ADMIN_EMAILS does not pin their role.
 */
export function isRoleSwitcher(email: string | null | undefined) {
  return Boolean(email) && list(process.env.ROLE_SWITCH_EMAILS ?? "yashvardhan.singh@pinebrooktechnologies.com").includes(email!.toLowerCase());
}

export function initials(name: string | null | undefined, email: string | null | undefined) {
  const words = (name || email?.split("@")[0] || "?").split(/[\s._-]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "?") + (words[1]?.[0] ?? "")).toUpperCase();
}
