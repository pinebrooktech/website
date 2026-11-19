import Link from "next/link";
import { Services } from "@/components/Services";
import { Status, card, cardHead, cardSelected, h2, label, muted, row } from "@/components/parts";
import { getOrganisation, listOrganisationUsers } from "@/lib/iam";
import { listMine } from "@/lib/queries";
import type { Viewer } from "@/lib/session";
import { readSnapshot } from "@/lib/uptime/engine";
import { incidentTitle, stateOf } from "@/lib/uptime/view";

const columns = { display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 24 } as const;

/** Only monitors shown to clients: the same view clients get on /status. */
async function PublicServices() {
  const { monitors, incidents } = await readSnapshot();
  const shown = monitors.filter(({ config }) => config.public && !config.paused && !config.archived);
  const ids = new Set(shown.map(({ config }) => config.id));
  const open = incidents.filter((incident) => incident.resolvedAt === null && ids.has(incident.monitorId));
  return (
    <section style={{ ...(open.length ? cardSelected : card), flex: "1 1 320px", minWidth: 0 }} aria-labelledby="service-status">
      <div style={cardHead}>
        <h2 id="service-status" style={h2}>
          Services
        </h2>
        <Link href="/status" className="link-action">
          Status page
        </Link>
      </div>
      {open.map((incident) => (
        <p key={incident.id} style={{ margin: 0, ...row, font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>
          {incidentTitle(incident)}
        </p>
      ))}
      {shown.length === 0 ? (
        <p style={{ margin: 0, ...row, ...muted }}>No services are published yet.</p>
      ) : (
        shown.map(({ config, data }) => {
          const state = stateOf(config, data);
          return (
            <div key={config.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, ...row }}>
              <span style={{ minWidth: 0, font: "600 14px/20px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" }}>
                {config.name}
              </span>
              <Status tone={state.tone}>{state.text}</Status>
            </div>
          );
        })
      )}
    </section>
  );
}

/** The DPDPA scanner's way in from Home, worded for what the role gets there. */
function Readiness({ guest }: { guest: boolean }) {
  return (
    <section style={card} aria-labelledby="readiness-check">
      <div style={cardHead}>
        <h2 id="readiness-check" style={h2}>
          DPDP readiness
        </h2>
        <Link href={guest ? "/dpdpa" : "/dpdpa/new"} className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
          {guest ? "Check My Website" : "New Scan"}
        </Link>
      </div>
      <p style={{ margin: 0, ...muted }}>
        {guest
          ? "Answer the readiness assessment, ten areas of the DPDP Act, 2023 and Rules, 2025, and we check your website's public pages too. You get a preview of each area."
          : "Scan your websites against 25 controls from the DPDP Act, 2023 and Rules, 2025. Every scan your organisation runs, and every report, stays here."}
      </p>
      {guest ? null : (
        <Link href="/dpdpa" className="link-action">
          Your scans
        </Link>
      )}
    </section>
  );
}

/** What Home's address carries: the service whose Connect was clicked, and a request's result. */
export type HomeSearch = { connect?: string; sent?: string; error?: string };

async function ServicesFor({ user, search }: { user: Viewer; search: HomeSearch }) {
  const mine = await listMine(user.email);
  return <Services connect={search.connect} sent={search.sent} error={search.error} organisation={user.organisationName ?? ""} mine={mine} />;
}

export function GuestHome({ user, search, services, readiness }: { user: Viewer; search: HomeSearch; services: boolean; readiness: boolean }) {
  const name = (user.name || user.email.split("@")[0]).split(/\s+/)[0];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      <section style={cardSelected} aria-labelledby="welcome">
        <h2 id="welcome" style={h2}>
          Welcome, {name}. You are signed in as a guest.
        </h2>
        <p style={{ margin: 0, ...muted }}>
          An admin decides what each account can see. Until then, here is what PineBrook does: connect with us on any of it below. If
          you already work with PineBrook, email it@pinebrooktechnologies.com from this address and ask for access.
        </p>
      </section>
      {services ? <ServicesFor user={user} search={search} /> : null}
      {readiness ? <Readiness guest /> : null}
    </div>
  );
}

export async function ClientHome({ user, search, status, scanner, services }: { user: Viewer; search: HomeSearch; status: boolean; scanner: boolean; services: boolean }) {
  const [organisation, people] = user.organisationId
    ? await Promise.all([getOrganisation(user.organisationId), listOrganisationUsers(user.organisationId)])
    : [null, []];
  return (
    <div style={columns}>
      <div style={{ flex: "999 1 480px", minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
        <section style={card} aria-labelledby="organisation">
          <h2 id="organisation" style={h2}>
            {organisation?.name ?? "Your organisation"}
          </h2>
          {organisation ? (
            <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
              <div>
                <dt style={label}>Email domain</dt>
                <dd style={{ margin: 0, font: "500 14px/20px var(--font-mono)", color: "var(--ink)" }}>{organisation.domain ?? "Not set"}</dd>
              </div>
              <div>
                <dt style={label}>PineBrook contact</dt>
                <dd style={{ margin: 0, font: "var(--text-body-sm)", color: "var(--ink)", overflowWrap: "anywhere" }}>
                  {organisation.contactEmail || "it@pinebrooktechnologies.com"}
                </dd>
              </div>
            </dl>
          ) : (
            <p style={{ margin: 0, ...muted }}>Your account is not linked to an organisation yet. Ask your PineBrook contact to link it.</p>
          )}
          {organisation?.notes ? <p style={{ margin: 0, ...row, ...muted, whiteSpace: "pre-wrap" }}>{organisation.notes}</p> : null}
        </section>
        {scanner ? <Readiness guest={false} /> : null}
        <section style={card} aria-labelledby="people">
          <h2 id="people" style={h2}>
            People with access
          </h2>
          {people.map((person) => (
            <div key={person.email} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 16px", ...row }}>
              <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{person.name}</span>
              <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)", overflowWrap: "anywhere" }}>{person.email}</span>
            </div>
          ))}
        </section>
      </div>
      {status ? <PublicServices /> : null}
      {services ? (
        <div style={{ flex: "1 1 100%", minWidth: 0 }}>
          <ServicesFor user={user} search={search} />
        </div>
      ) : null}
    </div>
  );
}
