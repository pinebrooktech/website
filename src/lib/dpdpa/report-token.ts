import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
const ISSUER = "dpdp-report";
const AUDIENCE = "dpdp-report";
const MAX_LIFETIME_S = 300;
const MIN_SECRET_LENGTH = 32;
function claimsOf(part: string): Record<string, unknown> {
    return JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as Record<string, unknown>;
}
export function verifyReportToken(token: string | undefined, scanId: string, nowMs = Date.now()): boolean {
    const secret = process.env.DPDP_API_AUTH_SECRET ?? "";
    if (!token || secret.length < MIN_SECRET_LENGTH)
        return false;
    const [header, body, signature] = token.split(".");
    if (!header || !body || !signature)
        return false;
    try {
        if (claimsOf(header).alg !== "HS256")
            return false;
        const expected = createHmac("sha256", secret).update(`${header}.${body}`).digest();
        const given = Buffer.from(signature, "base64url");
        if (given.length !== expected.length || !timingSafeEqual(given, expected))
            return false;
        const claims = claimsOf(body);
        const now = Math.floor(nowMs / 1000);
        return (claims.iss === ISSUER &&
            claims.aud === AUDIENCE &&
            claims.scan_id === scanId &&
            typeof claims.iat === "number" &&
            typeof claims.exp === "number" &&
            claims.exp > now &&
            claims.exp - claims.iat <= MAX_LIFETIME_S);
    }
    catch {
        return false;
    }
}
