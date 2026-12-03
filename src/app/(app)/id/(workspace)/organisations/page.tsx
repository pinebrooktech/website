import { Button } from "@/components/app/Button";
import { Denied, Flash, Page } from "@/components/app/Page";
import { card, h2, label, muted, row } from "@/components/app/parts";
import { can } from "@/lib/access";
import { listOrganisations, type Organisation } from "@/lib/iam";
import { pageAccess } from "@/lib/session";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { addOrganisation, archiveOrganisation, editOrganisation, removeOrganisation, restoreOrganisation } from "./actions";
import { appPath } from "@/lib/paths";

export const metadata = { title: "Organisations" };
export const dynamic = "force-dynamic";

function Fields({ organisation }: { organisation?: Organisation }) {
  return (
    <>
      <label className="form-field">
        Name
        <input name="name" required maxLength={120} defaultValue={organisation?.name} className="input" autoComplete="off" />
      </label>
      <label className="form-field">
        Email domain
        <input name="domain" placeholder="example.com" defaultValue={organisation?.domain ?? ""} className="input" autoComplete="off" />
      </label>
      <label className="form-field">
        PineBrook contact
        <input name="contact" type="email" defaultValue={organisation?.contactEmail} className="input" autoComplete="off" />
      </label>
      <label className="form-field" style={{ gridColumn: "1 / -1" }}>
        Notes
        <textarea name="notes" rows={2} maxLength={2000} defaultValue={organisation?.notes} className="input" />
      </label>
    </>
  );
}

function DeleteOrganisation({ organisation }: { organisation: Organisation }) {
  return (
    <form action={removeOrganisation}>
      <input type="hidden" name="id" value={organisation.id} />
      <ConfirmButton
        message={`Delete ${organisation.name} for good? Its ${organisation.members} ${organisation.members === 1 ? "client becomes a guest" : "clients become guests"}. This cannot be undone.`}
      >
        Delete
      </ConfirmButton>
    </form>
  );
}

export default async function OrganisationsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { user, allowed } = await pageAccess("organisations.view", appPath("/organisations"));
  if (!allowed) return <Denied title="Organisations" />;
  const [{ saved, error }, all] = await Promise.all([searchParams, listOrganisations()]);
  const editable = can(user!.role, "organisations.edit");
  const canDelete = can(user!.role, "delete");
  const organisations = all.filter((organisation) => !organisation.archivedAt);
  const archived = all.filter((organisation) => organisation.archivedAt);

  return (
    <Page
      title="Client"
      accent="organisations."
      actions={
        editable ? (
          <a href="#add" className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
            Add Organisation
          </a>
        ) : null
      }
      lead="People who sign in from an organisation's email domain start as its clients and see its page. Clients see nothing of other organisations. The team adds, edits and archives; only admins delete."
    >
      <Flash saved={saved} error={error} />

      <section style={card} aria-labelledby="list">
        <h2 id="list" style={h2}>
          {organisations.length} {organisations.length === 1 ? "organisation" : "organisations"}
        </h2>
        {organisations.length === 0 ? (
          <p style={{ margin: 0, ...row, ...muted }}>None yet. Add the first one below.</p>
        ) : null}
        {organisations.map((organisation) => (
          <article key={organisation.id} style={{ ...row, display: "flex", flexDirection: "column", gap: 8 }} aria-label={organisation.name}>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 16px" }}>
              <span style={{ font: "600 16px/24px var(--font-sans)", color: "var(--ink)" }}>{organisation.name}</span>
              <span style={muted}>
                {organisation.members} {organisation.members === 1 ? "person" : "people"}
              </span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px" }}>
              <span style={muted}>
                <span style={label}>Domain</span> <span style={{ fontFamily: "var(--font-mono)" }}>{organisation.domain ?? "none"}</span>
              </span>
              {organisation.contactEmail ? (
                <span style={muted}>
                  <span style={label}>Contact</span> {organisation.contactEmail}
                </span>
              ) : null}
            </div>
            {organisation.notes ? <p style={{ margin: 0, ...muted, whiteSpace: "pre-wrap" }}>{organisation.notes}</p> : null}
            {editable ? (
              <details>
                <summary className="link-action" style={{ cursor: "pointer", color: "var(--link)" }}>Edit</summary>
                <form action={editOrganisation} className="form-grid" style={{ marginTop: 12 }}>
                  <input type="hidden" name="id" value={organisation.id} />
                  <Fields organisation={organisation} />
                  <div className="inline-form">
                    <Button type="submit">Save</Button>
                  </div>
                </form>
                <div className="inline-form" style={{ marginTop: 12 }}>
                  <form action={archiveOrganisation}>
                    <input type="hidden" name="id" value={organisation.id} />
                    <Button type="submit" variant="outline">
                      Archive {organisation.name}
                    </Button>
                  </form>
                  {canDelete ? <DeleteOrganisation organisation={organisation} /> : null}
                </div>
              </details>
            ) : null}
          </article>
        ))}
      </section>

      {archived.length ? (
        <section style={card} aria-labelledby="archived">
          <h2 id="archived" style={h2}>
            Archived organisations
          </h2>
          <p style={{ margin: 0, ...muted }}>
            Their clients keep access. New sign-ins from their domains start as guests.{canDelete ? "" : " Only admins can delete."}
          </p>
          {archived.map((organisation) => (
            <div
              key={organisation.id}
              aria-label={organisation.name}
              style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", ...row }}
            >
              <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{organisation.name}</span>
                <span style={muted}>
                  {organisation.domain ?? "No domain"} · {organisation.members} {organisation.members === 1 ? "person" : "people"}
                </span>
              </span>
              {editable ? (
                <span className="inline-form">
                  <form action={restoreOrganisation}>
                    <input type="hidden" name="id" value={organisation.id} />
                    <Button type="submit" variant="outline">
                      Restore
                    </Button>
                  </form>
                  {canDelete ? <DeleteOrganisation organisation={organisation} /> : null}
                </span>
              ) : null}
            </div>
          ))}
        </section>
      ) : null}

      {editable ? (
        <section style={card} aria-labelledby="add">
          <h2 id="add" style={h2}>
            Add an organisation
          </h2>
          <form action={addOrganisation} className="form-grid">
            <Fields />
            <div>
              <Button type="submit">Add Organisation</Button>
            </div>
          </form>
        </section>
      ) : null}
    </Page>
  );
}
