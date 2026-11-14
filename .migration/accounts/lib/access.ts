/** Every account on this domain is staff: it always gets into the workspace, and only staff use the delivery workflow. */
export const STAFF_DOMAIN = "pinebrooktechnologies.com";

const list = (value: string | undefined) =>
  (value ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

const domainOf = (email: string) => email.toLowerCase().split("@").at(-1) ?? "";

/** Sessions last up to 400 days, so this is how someone who leaves loses access at once. */
export function isBlocked(email: string | null | undefined) {
  return Boolean(email) && list(process.env.ACCESS_BLOCKED_EMAILS).includes(email!.toLowerCase());
}

export function isStaff(email: string | null | undefined) {
  return Boolean(email) && !isBlocked(email) && domainOf(email!) === STAFF_DOMAIN;
}

export function isPreApproved(email: string | null | undefined) {
  if (!email || isBlocked(email)) return false;
  return (
    isStaff(email) ||
    list(process.env.ACCESS_ALLOWED_EMAILS).includes(email.toLowerCase()) ||
    list(process.env.ACCESS_ALLOWED_DOMAINS).includes(domainOf(email))
  );
}

export function initials(name: string | null | undefined, email: string | null | undefined) {
  const words = (name || email?.split("@")[0] || "?").split(/[\s._-]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "?") + (words[1]?.[0] ?? "")).toUpperCase();
}
