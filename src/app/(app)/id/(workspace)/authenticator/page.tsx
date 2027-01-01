import { Badge, Button, Card, Input } from "@/components/ui";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { CodeClock } from "@/components/app/CodeClock";
import { Denied, Flash, Page } from "@/components/app/Page";
import { h2, muted, mono, row, strong } from "@/components/app/parts";
import { NAME_MAX, type CodeRow, vaultKey, visibleCodes } from "@/lib/authenticator/store";
import { sharedWith } from "@/lib/authenticator/scope";
import { pageAccess } from "@/lib/session";
import { appPath } from "@/lib/paths";
import { addAuthenticatorAccount, removeAuthenticatorAccount, setAuthenticatorShare } from "./actions";

export const metadata = { title: "Authenticator" };
export const dynamic = "force-dynamic";

const spaced = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`;

const rowStyle = { ...row, display: "flex", flexWrap: "wrap" as const, alignItems: "center", gap: 16, justifyContent: "space-between" };

function Code({ account }: { account: CodeRow }) {
  return account.code ? (
    <output style={{ font: "700 28px/32px var(--font-mono)", letterSpacing: "0.08em", color: "var(--ink)" }} aria-label={`${account.name} code`}>
      {spaced(account.code)}
    </output>
  ) : (
    <span style={{ ...muted, color: "var(--danger)" }}>Could not read this key. Remove it and add it again.</span>
  );
}

export default async function AuthenticatorPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { user, allowed } = await pageAccess("authenticator", appPath("/authenticator"));
  if (!allowed) return <Denied title="Authenticator" />;
  const { saved, error } = await searchParams;
  const ready = Boolean(vaultKey());
  const { accounts, remainingMs } = ready ? await visibleCodes(user!) : { accounts: [], remainingMs: 0 };
  const mine = accounts.filter((account) => account.mine);
  const others = accounts.filter((account) => !account.mine);

  return (
    <Page
      title="Authenticator"
      lead="One-time codes for company accounts that ask for a code at sign-in. Codes change every 30 seconds. Each account is private to the person who added it. Sharing shares it with that person's role and above: an employee's account reaches employees, admins and supers, and an admin's reaches admins and supers only. Setup keys are encrypted and never sent to the browser."
    >
      <Flash saved={saved} error={error} />
      {!ready ? (
        <p role="alert" className="notice notice--bad">
          AUTHENTICATOR_KEY is not set on the server. Set it before adding accounts.
        </p>
      ) : null}

      {ready ? (
        <Card as="section" className="stack" aria-labelledby="mine">
          <div className="inline-form" style={{ justifyContent: "space-between" }}>
            <h2 id="mine" style={h2}>
              Your accounts
            </h2>
            <span style={muted}>
              New code in <CodeClock remainingMs={remainingMs} />
            </span>
          </div>
          {mine.length === 0 ? <p style={{ margin: 0, ...muted }}>No accounts yet. Add one below.</p> : null}
          {mine.map((account) => (
            <div key={account.id} style={rowStyle}>
              <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={strong}>{account.name}</span>
                {account.shared ? <Badge tone="primary">Shared with {sharedWith(user!.role).toLowerCase()}</Badge> : <Badge>Private</Badge>}
              </span>
              <span style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                <Code account={account} />
                <form action={setAuthenticatorShare}>
                  <input type="hidden" name="id" value={account.id} />
                  <input type="hidden" name="shared" value={account.shared ? "false" : "true"} />
                  <Button type="submit" variant="secondary">
                    {account.shared ? "Make private" : "Share with team"}
                  </Button>
                </form>
                <form action={removeAuthenticatorAccount}>
                  <input type="hidden" name="id" value={account.id} />
                  <ConfirmButton message={`Remove ${account.name}? Its codes will stop showing here for everyone.`}>Remove</ConfirmButton>
                </form>
              </span>
            </div>
          ))}
        </Card>
      ) : null}

      {ready && others.length > 0 ? (
        <Card as="section" className="stack" aria-labelledby="shared">
          <h2 id="shared" style={h2}>
            Shared with you
          </h2>
          {others.map((account) => (
            <div key={account.id} style={rowStyle}>
              <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={strong}>{account.name}</span>
                <span style={muted}>Added by {account.ownerEmail}</span>
              </span>
              <Code account={account} />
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
            Generate a fresh setup key on the service, then paste the key shown under its QR code. It is stored encrypted, starts private to you, and cannot be shown again.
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
