/**
 * The public readiness check, kept in this browser between "Save and Track This Check" and the sign-in that follows.
 * It is written only by that click, read only on the page the click leads to, and cleared once the check is stored (or
 * after a week). Nothing here leaves the browser: the stored copy is made by the visitor's own request after sign-in.
 */

const KEY = "pb_readiness_pending";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export type Pending = {
  /** Names the check, so a repeated request after sign-in stores it once. */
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
    /* nothing to clear */
  }
}
