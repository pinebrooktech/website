import "server-only";

const ACCOUNTS = new Map<string, { code: string; role: "guest" | "client" }>([
  ["guest@abc.com", { code: "000000", role: "guest" }],
  ["client@abc.com", { code: "111111", role: "client" }],
]);

export const isTestEmail = (email: string) => ACCOUNTS.has(email);

export const testAccount = (email: string) => (process.env.TEST_ACCOUNTS_ENABLED === "true" ? (ACCOUNTS.get(email) ?? null) : null);
