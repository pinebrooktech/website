import { Button, Card, Input } from "@/components/ui";
import { Flash, Page } from "@/components/app/Page";
import { h2, label, muted } from "@/components/app/parts";
import { ROLE_NAME, ROLE_NOTE } from "@/lib/access";
import { currentUser } from "@/lib/session";
import { leave, rename } from "./actions";

export const metadata = { title: "Your account" };
export const dynamic = "force-dynamic";

const ZONE = process.env.APP_TIMEZONE ?? "Asia/Kolkata";
const day = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "long", year: "numeric" });

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const [me, { saved, error }] = await Promise.all([currentUser(), searchParams]);
  const user = me!;
  const value = { margin: 0, font: "700 16px/24px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" } as const;

  return (
    <Page
      title="Your"
      accent="account."
      actions={
        <form action={leave}>
          <Button type="submit" variant="secondary">
            Sign Out
          </Button>
        </form>
      }
    >
      <Flash saved={saved} error={error} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
        <Card as="section" className="stack" aria-labelledby="profile" style={{ flex: "999 1 420px", minWidth: 0 }}>
          <h2 id="profile" style={h2}>
            Profile
          </h2>
          <form action={rename} className="form-grid">
            <Input label="Name" name="name" required maxLength={80} defaultValue={user.name} autoComplete="name" />
            <div>
              <Button type="submit" variant="secondary">
                Save Name
              </Button>
            </div>
          </form>
          <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
            <div>
              <dt style={label}>Email</dt>
              <dd style={value}>{user.email}</dd>
            </div>
            <div>
              <dt style={label}>Member since</dt>
              <dd style={value}>{day.format(user.createdAt)}</dd>
            </div>
          </dl>
        </Card>
        <Card as="section" className="stack" aria-labelledby="access" style={{ flex: "1 1 300px", minWidth: 0 }}>
          <h2 id="access" style={h2}>
            Access
          </h2>
          <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <dt style={label}>Role</dt>
              <dd style={value}>{ROLE_NAME[user.role]}</dd>
              <dd style={{ margin: 0, ...muted }}>{ROLE_NOTE[user.role]}</dd>
            </div>
            {user.account === "customer" ? (
              <div>
                <dt style={label}>Organisation</dt>
                <dd style={value}>{user.organisationName ?? "Not linked yet"}</dd>
              </div>
            ) : null}
          </dl>
        </Card>
      </div>
    </Page>
  );
}
