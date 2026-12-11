import { EMAIL_TLDS } from "@/lib/email-tlds";

const LOCAL_PART = "[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*";
const LABEL = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?";
const EMAIL_PATTERN = new RegExp(`^${LOCAL_PART}@(?:${LABEL}\\.)+([a-z]{2,63}|xn--[a-z0-9-]{1,59})$`, "i");

const RESERVED_TLDS: ReadonlySet<string> = new Set(["example", "invalid", "localhost", "test"]);

export function isValidEmailAddress(value: string) {
  if (value.length > 254) return false;
  const tld = EMAIL_PATTERN.exec(value)?.[1]?.toLowerCase();
  return tld !== undefined && (EMAIL_TLDS.has(tld) || RESERVED_TLDS.has(tld));
}
