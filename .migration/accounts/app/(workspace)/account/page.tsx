import { Button } from "@/components/Button";
import { Flash, Page } from "@/components/Page";
import { card, h2, label, muted } from "@/components/parts";
import { ROLE_NAME, ROLE_NOTE } from "@/lib/access";
import { currentUser } from "@/lib/session";
import { leave, rename } from "./actions";

export const metadata = { title: "Your account" };
export const dynamic = "force-dynamic";

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";
const day = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "long", year: "numeric" });

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const user = (await currentUser())!;
  const { saved, error } = await searchParams;
  const value = { margin: 0, font: "600 16px/24px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" } as const;

  return (
    <Page
      title="Your"
      accent="account."
      actions={
        <form action={leave}>
          <Button type="submit" variant="outline">
            Sign Out
          </Button>
        </form>
      }
    >
      <Flash saved={saved} error={error} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
        <section style={{ ...card, flex: "999 1 420px", minWidth: 0 }} aria-labelledby="profile">
          <h2 id="profile" style={h2}>
            Profile
          </h2>
          <form action={rename} className="form-grid">
            <label className="form-field">
              Name
              <input name="name" required maxLength={80} defaultValue={user.name} className="input" autoComplete="name" />
            </label>
            <div>
              <Button type="submit" variant="outline">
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
        </section>
        <section style={{ ...card, flex: "1 1 300px", minWidth: 0 }} aria-labelledby="access">
          <h2 id="access" style={h2}>
            Access
          </h2>
          <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <dt style={label}>Role</dt>
              <dd style={value}>{ROLE_NAME[user.role]}</dd>
              <dd style={{ margin: 0, ...muted }}>{ROLE_NOTE[user.role]}</dd>
            </div>
            {user.role === "client" ? (
              <div>
                <dt style={label}>Organisation</dt>
                <dd style={value}>{user.organisationName ?? "Not linked yet"}</dd>
              </div>
            ) : null}
          </dl>
          <p style={{ margin: 0, ...muted }}>Only an admin can change your role. You stay signed in on this device until you sign out.</p>
        </section>
      </div>
    </Page>
  );
}
