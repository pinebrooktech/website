import { createHmac } from "node:crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const STEP_MS = 30_000;
const MIN_KEY_BYTES = 10;

export const PERIOD_SECONDS = 30;

export function normaliseSetupKey(value: unknown) {
  return String(value ?? "")
    .replace(/[\s-]/g, "")
    .toUpperCase()
    .replace(/=+$/, "");
}

export function decodeSetupKey(key: string): Buffer | null {
  if (!/^[A-Z2-7]+$/.test(key)) return null;
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of key) {
    buffer = (buffer << 5) | ALPHABET.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xff);
    }
  }
  const secret = Buffer.from(bytes);
  return secret.length >= MIN_KEY_BYTES ? secret : null;
}

export function totpAt(secret: Buffer, at: number) {
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(at / STEP_MS)));
  const hmac = createHmac("sha1", secret).update(counter).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) | ((hmac[offset + 1] & 0xff) << 16) | ((hmac[offset + 2] & 0xff) << 8) | (hmac[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, "0");
}

export function remainingMs(at: number) {
  return STEP_MS - (at % STEP_MS);
}
