import { Button } from "@/components/app/Button";
import { Denied, Flash, Page } from "@/components/app/Page";
import { card, h2, muted } from "@/components/app/parts";
import { ROLES, ROLE_NAME, ROLE_NOTE, fixedRole, staffDomain, type Role } from "@/lib/access";
import { listOrganisations, listUsers, type Organisation, type User } from "@/lib/iam";
import { pageAccess } from "@/lib/session";
import { addPerson, changeAccess, removePerson, setSuspended } from "./actions";
import { appPath } from "@/lib/paths";

export const metadata = { title: "People and access" };
export const dynamic = "force-dynamic";

const ZONE = process.env.UPTIME_TIMEZONE ?? "Asia/Kolkata";
const when = (date: Date | null) =>
  date ? new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(date) : "Never";

/** Super is offered to supers only: an admin cannot make anyone super, so the choice is not on their form. */
function RoleFields({ user, organisations, viewer }: { user?: User; organisations: Organisation[]; viewer: Role }) {
  return (
    <>
      <select name="role" defaultValue={user?.role ?? "guest"} className="input" aria-label="Role">
        {ROLES.filter((role) => role !== "super" || viewer === "super").map((role) => (
          <option key={role} value={role}>
            {ROLE_NAME[role]}
          </option>
        ))}
      </select>
      <select name="organisation" defaultValue={user?.organisationId ?? ""} className="input" aria-label="Organisation, for clients">
        <option value="">No organisation</option>
        {organisations
          .filter((organisation) => !organisation.archivedAt || organisation.id === user?.organisationId)
          .map((organisation) => (
            <option key={organisation.id} value={organisation.id}>
              {organisation.name}
              {organisation.archivedAt ? " (archived)" : ""}
            </option>
          ))}
      </select>
    </>
  );
}

function Person({ user, me, organisations }: { user: User; me: User; organisations: Organisation[] }) {
  // Pinned by the environment, or a super seen by an admin: only a super changes a super.
  const locked = user.fixed || (user.role === "super" && me.role !== "super");
  const pinned = fixedRole(user.email);
  return (
    <tr data-email={user.email}>
      <td data-label="Person">
        <div style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>
          {user.name} {user.email === me.email ? <span className="badge">You</span> : null}
        </div>
        <div style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{user.email}</div>
      </td>
      <td data-label="Access">
        {locked ? (
          <span className="badge badge--admin">
            {ROLE_NAME[user.role]}
            {user.fixed && pinned ? ` · ${pinned === "super" ? "SUPER_EMAILS" : "ADMIN_EMAILS"}` : ""}
          </span>
        ) : (
          <form action={changeAccess} className="inline-form">
            <input type="hidden" name="email" value={user.email} />
            <RoleFields user={user} organisations={organisations} viewer={me.role} />
            <Button type="submit" variant="outline">
              Save
            </Button>
          </form>
        )}
      </td>
      <td data-label="Status">
        {user.suspended ? <span className="badge badge--bad">Suspended</span> : <span className="badge">Active</span>}
      </td>
      <td data-label="Last seen" style={{ whiteSpace: "nowrap" }}>
        {when(user.lastSeenAt)}
      </td>
      <td>
        {locked || user.email === me.email ? null : (
          <div className="inline-form">
            <form action={setSuspended}>
              <input type="hidden" name="email" value={user.email} />
              <input type="hidden" name="suspend" value={String(!user.suspended)} />
              <Button type="submit" variant="ghost" style={{ padding: 0 }}>
                {user.suspended ? "Reinstate" : "Suspend"}
              </Button>
            </form>
            <form action={removePerson}>
              <input type="hidden" name="email" value={user.email} />
              <Button type="submit" variant="ghost" style={{ padding: 0 }}>
                Remove
              </Button>
            </form>
          </div>
        )}
      </td>
    </tr>
  );
}

export default async function MembersPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { user, allowed } = await pageAccess("members", appPath("/members"));
  if (!allowed) return <Denied title="People and" accent="access." />;
  const [{ saved, error }, people, organisations] = await Promise.all([searchParams, listUsers(), listOrganisations()]);
  const waiting = people.filter((person) => person.role === "guest" && !person.suspended).length;

  return (
    <Page
      title="People and"
      accent="access."
      actions={
        <a href="#add" className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
          Add Person
        </a>
      }
      lead={`Everyone starts as a guest the first time they sign in, except addresses on an organisation's domain, which start as its clients. ${staffDomain()} addresses are PineBrook's own people: add each one here, with a role, before they sign in. Changes apply on the person's next click.`}
    >
      <Flash saved={saved} error={error} />

      <section style={card} aria-labelledby="people">
        <h2 id="people" style={h2}>
          {people.length} {people.length === 1 ? "person" : "people"}
          {waiting ? <span style={{ ...muted, marginLeft: 12 }}>{waiting} waiting as guests</span> : null}
        </h2>
        <div className="table-wrap">
          <table className="table table--stack">
            <thead>
              <tr>
                <th>Person</th>
                <th>Role and organisation</th>
                <th>Status</th>
                <th>Last seen</th>
                <th>
                  <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {people.map((person) => (
                <Person key={person.email} user={person} me={user!} organisations={organisations} />
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
        <section style={{ ...card, flex: "999 1 420px", minWidth: 0 }} aria-labelledby="add">
          <h2 id="add" style={h2}>
            Add someone before they sign in
          </h2>
          <form action={addPerson} className="form-grid">
            <label className="form-field">
              Email
              <input name="email" type="email" required className="input" autoComplete="off" />
            </label>
            <label className="form-field">
              Name
              <input name="name" className="input" maxLength={80} autoComplete="off" />
            </label>
            <div className="form-field">
              Role and organisation
              <div className="inline-form">
                <RoleFields organisations={organisations} viewer={user!.role} />
              </div>
            </div>
            <div>
              <Button type="submit">Add Person</Button>
            </div>
          </form>
        </section>
        <section style={{ ...card, flex: "1 1 300px", minWidth: 0 }} aria-labelledby="roles">
          <h2 id="roles" style={h2}>
            Roles
          </h2>
          <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            {ROLES.map((role) => (
              <div key={role}>
                <dt style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{ROLE_NAME[role]}</dt>
                <dd style={{ margin: 0, ...muted }}>{ROLE_NOTE[role]}</dd>
              </div>
            ))}
          </dl>
          <p style={{ margin: 0, ...muted }}>
            Suspending locks someone out at once. Removing deletes the account; if they sign in again they start over as a guest.
          </p>
        </section>
      </div>
    </Page>
  );
}
