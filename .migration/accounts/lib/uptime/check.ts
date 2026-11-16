import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { CheckOutcome, MonitorConfig } from "./types";

const MAX_REDIRECTS = 5;
const MAX_BODY_BYTES = 1_000_000;

function isPrivateAddress(address: string) {
  if (isIP(address) === 4) {
    const [a, b] = address.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    );
  }
  const v6 = address.toLowerCase();
  if (v6.startsWith("::ffff:")) return isPrivateAddress(v6.slice(7));
  return v6 === "::" || v6 === "::1" || /^f[cd]/.test(v6) || /^fe[89ab]/.test(v6);
}

/** Monitors are fetched from our own infrastructure, so they must not reach into it. */
export async function assertPublicTarget(target: string) {
  let parsed: URL;
  try {
    parsed = new URL(target);
  } catch {
    throw new Error("Not a valid URL");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("Only http and https URLs can be monitored");
  if (parsed.username || parsed.password) throw new Error("URLs with credentials are not allowed");
  if (!(await isPublicHost(parsed.hostname))) throw new Error("Private and local addresses cannot be monitored");
  return parsed;
}

/** False for a host that resolves to a private, loopback or link-local address. UPTIME_ALLOW_PRIVATE=1 lifts that for local development. */
export async function isPublicHost(hostname: string) {
  if (process.env.UPTIME_ALLOW_PRIVATE === "1") return true;
  const host = hostname.replace(/^\[|\]$/g, "");
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((entry) => entry.address);
  return addresses.length > 0 && !addresses.some(isPrivateAddress);
}

async function bodyContains(response: Response, keyword: string) {
  const reader = response.body?.getReader();
  if (!reader) return false;
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  while (bytes < MAX_BODY_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    text += decoder.decode(value, { stream: true });
    if (text.includes(keyword)) {
      await reader.cancel();
      return true;
    }
  }
  await reader.cancel().catch(() => {});
  return false;
}

const NETWORK_ERRORS: Record<string, string> = {
  ENOTFOUND: "Host name not found",
  EAI_AGAIN: "Host name lookup failed",
  ECONNREFUSED: "Connection refused",
  ECONNRESET: "Connection reset",
  ETIMEDOUT: "Timed out",
  UND_ERR_CONNECT_TIMEOUT: "Timed out",
  UND_ERR_SOCKET: "Connection closed",
};

function describe(error: unknown) {
  if (error instanceof Error) {
    if (error.name === "TimeoutError" || error.name === "AbortError") return "Timed out";
    const cause = (error as { cause?: { code?: string } }).cause;
    if (cause?.code) return NETWORK_ERRORS[cause.code] ?? (/CERT|SSL|TLS/.test(cause.code) ? "TLS certificate problem" : cause.code);
    return error.message;
  }
  return "Request failed";
}

export async function runCheck(config: MonitorConfig): Promise<CheckOutcome> {
  const t = Date.now();
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);
  const signal = AbortSignal.timeout(config.timeoutMs);
  const down = (detail: string): CheckOutcome => ({ t, result: "down", ms: elapsed(), detail });

  try {
    let target = config.url;
    let response: Response | undefined;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      await assertPublicTarget(target);
      response = await fetch(target, {
        method: config.method,
        redirect: "manual",
        signal,
        cache: "no-store",
        headers: { "User-Agent": "PineBrookUptime/1.0", Accept: "*/*" },
      });
      const location = response.headers.get("location");
      // An expected 3xx is the answer, not something to follow.
      if (response.status < 300 || response.status >= 400 || !location || config.expect === response.status) break;
      if (hop === MAX_REDIRECTS) return down("Too many redirects");
      await response.body?.cancel();
      target = new URL(location, target).toString();
    }
    if (!response) return down("No response");

    const statusOk = config.expect === null ? response.status >= 200 && response.status < 400 : response.status === config.expect;
    if (!statusOk) {
      await response.body?.cancel();
      return down(`HTTP ${response.status}`);
    }
    if (config.keyword && config.method === "GET") {
      if (!(await bodyContains(response, config.keyword))) return down("Keyword not found");
    } else {
      await response.body?.cancel();
    }

    const ms = elapsed();
    return { t, result: ms > config.slowMs ? "slow" : "up", ms, detail: `HTTP ${response.status}` };
  } catch (error) {
    return down(describe(error));
  }
}
