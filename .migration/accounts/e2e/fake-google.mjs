// A stand-in for Google's OpenID Connect endpoints, so tests can run the real sign-in redirect and callback.
// The app is pointed here with AUTH_GOOGLE_ISSUER. Never deploy it.
import { createHash, createSign, generateKeyPairSync, randomBytes } from "node:crypto";
import { createServer } from "node:http";

const escapeHtml = (value) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => (body += chunk));
    request.on("end", () => resolve(body));
    request.on("error", reject);
  });
}

/**
 * @param {{ clientId: string, clientSecret: string, accounts: { sub: string, email: string, name: string, email_verified: boolean }[] }} options
 */
export async function startFakeGoogle({ clientId, clientSecret, accounts }) {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: "jwk" }), kid: "e2e", alg: "RS256", use: "sig" };
  const codes = new Map();
  const tokens = new Map();
  let issuer = "";

  const base64url = (value) => Buffer.from(typeof value === "string" ? value : JSON.stringify(value)).toString("base64url");
  const sign = (claims) => {
    const unsigned = `${base64url({ alg: "RS256", kid: "e2e", typ: "JWT" })}.${base64url(claims)}`;
    return `${unsigned}.${createSign("RSA-SHA256").update(unsigned).sign(privateKey).toString("base64url")}`;
  };
  const claimsFor = (account) => ({ sub: account.sub, email: account.email, email_verified: account.email_verified, name: account.name });

  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", issuer);
    const json = (status, body) => {
      response.writeHead(status, { "content-type": "application/json", "cache-control": "no-store" });
      response.end(JSON.stringify(body));
    };

    if (url.pathname === "/.well-known/openid-configuration") {
      return json(200, {
        issuer,
        authorization_endpoint: `${issuer}/authorize`,
        token_endpoint: `${issuer}/token`,
        userinfo_endpoint: `${issuer}/userinfo`,
        jwks_uri: `${issuer}/jwks`,
        response_types_supported: ["code"],
        subject_types_supported: ["public"],
        id_token_signing_alg_values_supported: ["RS256"],
        code_challenge_methods_supported: ["S256"],
        token_endpoint_auth_methods_supported: ["client_secret_basic", "client_secret_post"],
      });
    }

    if (url.pathname === "/jwks") return json(200, { keys: [jwk] });

    if (url.pathname === "/authorize") {
      const params = url.searchParams;
      if (params.get("client_id") !== clientId) return json(400, { error: "invalid_client" });
      const chosen = params.get("account");
      if (chosen === null) {
        const links = accounts.map((account, index) => {
          const next = new URLSearchParams(params);
          next.set("account", String(index));
          return `<li><a href="/authorize?${escapeHtml(next.toString())}">${escapeHtml(account.email)}</a></li>`;
        });
        response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        return response.end(`<!doctype html><title>Choose an account</title><h1>Choose an account</h1><ul>${links.join("")}</ul>`);
      }
      const account = accounts[Number(chosen)];
      if (!account) return json(400, { error: "unknown_account" });
      const code = randomBytes(16).toString("hex");
      codes.set(code, {
        account,
        redirectUri: params.get("redirect_uri"),
        challenge: params.get("code_challenge"),
        nonce: params.get("nonce"),
      });
      const back = new URL(params.get("redirect_uri"));
      back.searchParams.set("code", code);
      if (params.get("state")) back.searchParams.set("state", params.get("state"));
      response.writeHead(302, { location: back.toString() });
      return response.end();
    }

    if (url.pathname === "/token" && request.method === "POST") {
      const body = new URLSearchParams(await readBody(request));
      const header = request.headers.authorization ?? "";
      const [id, secret] = header.startsWith("Basic ")
        ? Buffer.from(header.slice(6), "base64")
            .toString()
            .split(":")
            .map((part) => decodeURIComponent(part.replace(/\+/g, " ")))
        : [body.get("client_id"), body.get("client_secret")];
      if (id !== clientId || secret !== clientSecret) return json(401, { error: "invalid_client" });

      const grant = codes.get(body.get("code"));
      codes.delete(body.get("code"));
      if (!grant || grant.redirectUri !== body.get("redirect_uri")) return json(400, { error: "invalid_grant" });
      if (grant.challenge) {
        const verifier = body.get("code_verifier") ?? "";
        if (createHash("sha256").update(verifier).digest("base64url") !== grant.challenge) {
          return json(400, { error: "invalid_grant", error_description: "PKCE verification failed" });
        }
      }

      const now = Math.floor(Date.now() / 1000);
      const accessToken = randomBytes(16).toString("hex");
      tokens.set(accessToken, grant.account);
      const idToken = sign({
        iss: issuer,
        aud: clientId,
        iat: now,
        exp: now + 3600,
        ...claimsFor(grant.account),
        ...(grant.nonce ? { nonce: grant.nonce } : {}),
      });
      return json(200, {
        access_token: accessToken,
        token_type: "Bearer",
        expires_in: 3600,
        scope: "openid email profile",
        id_token: idToken,
      });
    }

    if (url.pathname === "/userinfo") {
      const account = tokens.get((request.headers.authorization ?? "").replace(/^Bearer /, ""));
      return account ? json(200, claimsFor(account)) : json(401, { error: "invalid_token" });
    }

    json(404, { error: "not_found" });
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  issuer = `http://127.0.0.1:${server.address().port}`;
  return { issuer, close: () => new Promise((resolve) => server.close(resolve)) };
}
