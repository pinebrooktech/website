import "server-only";

const ACCOUNTS = new Map<string, { code: string; plan: "free" | "full" }>([
  ["guest@abc.com", { code: "000000", plan: "free" }],
  ["client@abc.com", { code: "111111", plan: "full" }],
]);

export const isTestEmail = (email: string) => ACCOUNTS.has(email);

export const testAccount = (email: string) => (process.env.TEST_ACCOUNTS_ENABLED === "true" ? (ACCOUNTS.get(email) ?? null) : null);
