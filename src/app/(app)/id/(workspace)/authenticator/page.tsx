import { Button, Card, Input } from "@/components/ui";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { CodeClock } from "@/components/app/CodeClock";
import { Denied, Flash, Page } from "@/components/app/Page";
import { h2, muted, mono, row, strong } from "@/components/app/parts";
import { NAME_MAX, currentCodes, vaultKey } from "@/lib/authenticator/store";
import { pageAccess } from "@/lib/session";
import { appPath } from "@/lib/paths";
import { addAuthenticatorAccount, removeAuthenticatorAccount } from "./actions";

export const metadata = { title: "Authenticator" };
export const dynamic = "force-dynamic";

const spaced = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`;

export default async function AuthenticatorPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { allowed } = await pageAccess("authenticator", appPath("/authenticator"));
  if (!allowed) return <Denied title="Authenticator" />;
  const { saved, error } = await searchParams;
  const ready = Boolean(vaultKey());
  const { accounts, remainingMs } = ready ? await currentCodes() : { accounts: [], remainingMs: 0 };

  return (
    <Page
      title="Authenticator"
      lead="One-time codes for the company accounts that ask for a code at sign-in. Only admins and supers see this page. Codes change every 30 seconds. Setup keys are encrypted on the server and never sent to the browser."
    >
      <Flash saved={saved} error={error} />
      {!ready ? (
        <p role="alert" className="notice notice--bad">
          AUTHENTICATOR_KEY is not set on the server. Set it before adding accounts.
        </p>
      ) : null}

      {ready ? (
        <Card as="section" className="stack" aria-labelledby="codes">
          <div className="inline-form" style={{ justifyContent: "space-between" }}>
            <h2 id="codes" style={h2}>
              {accounts.length} {accounts.length === 1 ? "account" : "accounts"}
            </h2>
            <span style={muted}>
              New code in <CodeClock remainingMs={remainingMs} />
            </span>
          </div>
          {accounts.length === 0 ? <p style={{ margin: 0, ...muted }}>No accounts yet. Add one below.</p> : null}
          {accounts.map((account) => (
            <div key={account.id} style={{ ...row, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16, justifyContent: "space-between" }}>
              <span style={strong}>{account.name}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 16 }}>
                {account.code ? (
                  <output style={{ font: "700 28px/32px var(--font-mono)", letterSpacing: "0.08em", color: "var(--ink)" }} aria-label={`${account.name} code`}>
                    {spaced(account.code)}
                  </output>
                ) : (
                  <span style={{ ...muted, color: "var(--danger)" }}>Could not read this key. Remove it and add it again.</span>
                )}
                <form action={removeAuthenticatorAccount}>
                  <input type="hidden" name="id" value={account.id} />
                  <ConfirmButton message={`Remove ${account.name}? Its codes will stop showing here.`}>Remove</ConfirmButton>
                </form>
              </span>
            </div>
          ))}
        </Card>
      ) : null}

      {ready ? (
        <Card as="form" className="stack" action={addAuthenticatorAccount} aria-labelledby="add">
          <h2 id="add" style={h2}>
            Add an account
          </h2>
          <p style={{ margin: 0, ...muted }}>
            Generate a fresh setup key on the service, then paste the key shown under its QR code. The key is stored encrypted and cannot be shown again.
          </p>
          <div className="form-grid">
            <Input label="Account name" name="name" required maxLength={NAME_MAX} placeholder="GitHub" autoComplete="off" />
            <Input label="Setup key" name="secret" type="password" required autoComplete="off" spellCheck={false} style={mono} />
          </div>
          <div className="inline-form">
            <Button type="submit" variant="secondary">
              Add account
            </Button>
          </div>
        </Card>
      ) : null}
    </Page>
  );
}
