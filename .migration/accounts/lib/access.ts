const list = (value: string | undefined) =>
  (value ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);

export function isPreApproved(email: string | null | undefined) {
  if (!email) return false;
  const address = email.toLowerCase();
  const domain = address.split("@")[1];
  return list(process.env.ACCESS_ALLOWED_EMAILS).includes(address) || list(process.env.ACCESS_ALLOWED_DOMAINS).includes(domain);
}

export function initials(name: string | null | undefined, email: string | null | undefined) {
  const words = (name || email?.split("@")[0] || "?").split(/[\s._-]+/).filter(Boolean);
  return ((words[0]?.[0] ?? "?") + (words[1]?.[0] ?? "")).toUpperCase();
}
