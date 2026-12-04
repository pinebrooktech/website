const KEY = "pb_readiness_pending";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export type Pending = {
  id: string;
  at: number;
  organisation: string;
  sector: string;
  size: string;
  kids: "yes" | "no";
  answers: Record<string, string>;
};

export function writePending(pending: Pending): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(pending));
    return true;
  } catch {
    return false;
  }
}

export function readPending(): Pending | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Pending> | null;
    const fresh = value && typeof value.at === "number" && Date.now() - value.at < MAX_AGE_MS;
    if (fresh && typeof value.id === "string" && value.answers && typeof value.answers === "object" && (value.kids === "yes" || value.kids === "no")) {
      return value as Pending;
    }
    if (value) localStorage.removeItem(KEY);
    return null;
  } catch {
    return null;
  }
}

export function clearPending() {
  try {
    localStorage.removeItem(KEY);
  } catch {
  }
}
