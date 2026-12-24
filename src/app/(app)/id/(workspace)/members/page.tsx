import { Badge, Button, Card, Checkbox, Input, Select } from "@/components/ui";
import { Denied, Flash, Page } from "@/components/app/Page";
import { h2, muted } from "@/components/app/parts";
import { ACCOUNT_NAME, ACCOUNT_TYPES, PLANS, PLAN_NAME, ROLES, ROLE_NAME, ROLE_NOTE, fixedRole, staffDomain, type Role } from "@/lib/access";
import { PACKS } from "@/lib/dpdpa/guest-content";
import { listOrganisations, listUsers, type Organisation, type User } from "@/lib/iam";
import { pageAccess } from "@/lib/session";
import { addPerson, changePlan, changeAccess, removePerson, setSuspended } from "./actions";
import { appPath } from "@/lib/paths";

export const metadata = { title: "People And Access" };
export const dynamic = "force-dynamic";

const ZONE = process.env.APP_TIMEZONE ?? "Asia/Kolkata";
const when = (date: Date | null) =>
  date ? new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(date) : "Never";

function RoleFields({ user, organisations, viewer }: { user?: User; organisations: Organisation[]; viewer: Role }) {
  return (
    <>
      <Select name="role" defaultValue={user?.account ?? "customer"}  aria-label="Role">
        {ACCOUNT_TYPES.filter((type) => type !== "super" || viewer === "super").map((type) => (
          <option key={type} value={type}>
            {ACCOUNT_NAME[type]}
          </option>
        ))}
      </Select>
      <Select name="organisation" defaultValue={user?.organisationId ?? ""}  aria-label="Organisation, for customers">
        <option value="">No organisation</option>
        {organisations
          .filter((organisation) => !organisation.archivedAt || organisation.id === user?.organisationId)
          .map((organisation) => (
            <option key={organisation.id} value={organisation.id}>
              {organisation.name}
              {organisation.archivedAt ? " (archived)" : ""}
            </option>
          ))}
      </Select>
    </>
  );
}

function CustomerPlan({ user, organisations }: { user: User; organisations: Organisation[] }) {
  const organisation = organisations.find((item) => item.id === user.organisationId);
  if (!organisation) return <p style={{ margin: 0, ...muted }}>No organisation, so no plan. Choose one above.</p>;
  if (organisation.archivedAt) return <p style={{ margin: 0, ...muted }}>{organisation.name} is archived. Restore it on Organisations to change its plan.</p>;
  return (
    <details>
      <summary className="link-action" style={{ cursor: "pointer", color: "var(--link)" }}>
        Plan · {PLAN_NAME[organisation.plan]}
      </summary>
      <form action={changePlan} className="form-grid" style={{ marginTop: 12 }}>
        <input type="hidden" name="organisation" value={organisation.id} />
        <Select label="Plan" name="plan" defaultValue={organisation.plan} hint="Full opens full scan reports and shared assessments to its customers.">
          {PLANS.map((plan) => (
            <option key={plan} value={plan}>
              {PLAN_NAME[plan]}
            </option>
          ))}
        </Select>
        <fieldset className="span-all org-packs">
          <legend>Enabled packs</legend>
          {PACKS.map((pack) => (
            <Checkbox key={pack.slug} name="packs" value={pack.slug} label={pack.name} defaultChecked={organisation.packs.includes(pack.slug)} />
          ))}
        </fieldset>
        <div className="inline-form">
          <Button type="submit" variant="secondary">
            Save plan
          </Button>
        </div>
      </form>
    </details>
  );
}

function Person({ user, me, organisations }: { user: User; me: User; organisations: Organisation[] }) {
  const locked = user.fixed || (user.role === "super" && me.role !== "super");
  const pinned = fixedRole(user.email);
  return (
    <tr data-email={user.email}>
      <td data-label="Person">
        <div style={{ font: "700 14px/20px var(--font-sans)", color: "var(--ink)" }}>
          {user.name} {user.email === me.email ? <Badge>You</Badge> : null}
        </div>
        <div style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{user.email}</div>
        {user.account === "customer" ? <div style={{ ...muted }} data-plan>{ROLE_NAME[user.role]}</div> : null}
      </td>
      <td data-label="Access">
        {locked ? (
          <Badge tone="primary">
            {ROLE_NAME[user.role]}
            {user.fixed && pinned ? ` · ${pinned === "super" ? "SUPER_EMAILS" : "ADMIN_EMAILS"}` : ""}
          </Badge>
        ) : (
          <form action={changeAccess} className="inline-form">
            <input type="hidden" name="email" value={user.email} />
            <RoleFields user={user} organisations={organisations} viewer={me.role} />
            <Button type="submit" variant="secondary">
              Save
            </Button>
          </form>
        )}
        {user.account === "customer" ? <CustomerPlan user={user} organisations={organisations} /> : null}
      </td>
      <td data-label="Status">
        {user.suspended ? <Badge tone="bad">Suspended</Badge> : <Badge>Active</Badge>}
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
  if (!allowed) return <Denied title="People And" accent="Access" />;
  const [{ saved, error }, people, organisations] = await Promise.all([searchParams, listUsers(), listOrganisations()]);
  const waiting = people.filter((person) => person.role === "guest" && !person.suspended).length;

  return (
    <Page
      title="People And"
      accent="Access"
      actions={
        <Button href="#add">
          Add Person
        </Button>
      }
      lead={`Everyone outside PineBrook is a customer. A customer's plan comes from their organisation: no organisation means Free, and addresses on an organisation's domain join it when they first sign in. ${staffDomain()} addresses start as employees the first time they sign in. Change a role or organisation here at any time. Changes apply on the person's next click.`}
    >
      <Flash saved={saved} error={error} />

      <Card as="section" className="stack" aria-labelledby="people">
        <h2 id="people" style={h2}>
          {people.length} {people.length === 1 ? "person" : "people"}
          {waiting ? <span style={{ ...muted, marginLeft: 12 }}>{waiting} on the Free plan</span> : null}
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
      </Card>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
        <Card as="section" className="stack" aria-labelledby="add" style={{ flex: "999 1 420px", minWidth: 0 }}>
          <h2 id="add" style={h2}>
            Add someone before they sign in
          </h2>
          <form action={addPerson} className="form-grid">
            <Input label="Email" name="email" type="email" required autoComplete="off" />
            <Input label="Name" name="name" maxLength={80} autoComplete="off" />
            <div className="ui-field span-all">
              <span className="ui-field__label">Role and organisation</span>
              <div className="inline-form">
                <RoleFields organisations={organisations} viewer={user!.role} />
              </div>
            </div>
            <div>
              <Button type="submit">Add Person</Button>
            </div>
          </form>
        </Card>
        <Card as="section" className="stack" aria-labelledby="roles" style={{ flex: "1 1 300px", minWidth: 0 }}>
          <h2 id="roles" style={h2}>
            Roles
          </h2>
          <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            {ROLES.map((role) => (
              <div key={role}>
                <dt style={{ font: "700 14px/20px var(--font-sans)", color: "var(--ink)" }}>{ROLE_NAME[role]}</dt>
                <dd style={{ margin: 0, ...muted }}>{ROLE_NOTE[role]}</dd>
              </div>
            ))}
          </dl>
          <p style={{ margin: 0, ...muted }}>
            Suspending locks someone out at once. Removing deletes the account; if they sign in again they start over as a customer.
          </p>
        </Card>
      </div>
    </Page>
  );
}
