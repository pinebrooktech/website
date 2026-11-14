import { Button } from "@/components/Button";
import { Denied, Flash, Page } from "@/components/Page";
import { card, h2, label, muted, row } from "@/components/parts";
import { can } from "@/lib/access";
import { listOrganisations, type Organisation } from "@/lib/iam";
import { pageAccess } from "@/lib/session";
import { addOrganisation, editOrganisation, removeOrganisation } from "./actions";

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

export default async function OrganisationsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { user, allowed } = await pageAccess("organisations.view", "/organisations");
  if (!allowed) return <Denied title="Organisations" />;
  const { saved, error } = await searchParams;
  const editable = can(user!.role, "organisations.edit");
  const organisations = await listOrganisations();

  return (
    <Page
      title="Client"
      accent="organisations."
      lead="People who sign in from an organisation's email domain start as its clients and see its page. Clients see nothing of other organisations."
    >
      <Flash saved={saved} error={error} />

      <section style={card} aria-labelledby="list">
        <h2 id="list" style={h2}>
          {organisations.length} {organisations.length === 1 ? "organisation" : "organisations"}
        </h2>
        {organisations.length === 0 ? (
          <p style={{ margin: 0, ...row, ...muted }}>{editable ? "None yet. Add the first one below." : "None yet. An admin adds them."}</p>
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
                <summary style={{ cursor: "pointer", font: "var(--text-button)", color: "var(--link)" }}>Edit</summary>
                <form action={editOrganisation} className="form-grid" style={{ marginTop: 12 }}>
                  <input type="hidden" name="id" value={organisation.id} />
                  <Fields organisation={organisation} />
                  <div className="inline-form">
                    <Button type="submit">Save</Button>
                  </div>
                </form>
                <form action={removeOrganisation} style={{ marginTop: 12 }}>
                  <input type="hidden" name="id" value={organisation.id} />
                  <Button type="submit" variant="ghost" style={{ padding: 0 }}>
                    Remove {organisation.name}
                  </Button>
                </form>
              </details>
            ) : null}
          </article>
        ))}
      </section>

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
