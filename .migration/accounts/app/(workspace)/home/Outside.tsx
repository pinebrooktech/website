import Link from "next/link";
import { runResult, when } from "@/components/dpdpa";
import { RequestList, ServiceTiles } from "@/components/Services";
import { StatusDot } from "@/components/parts";
import { Status, card, cardHead, cardSelected, h2, label, muted, row } from "@/components/parts";
import { getOrganisation, listOrganisationUsers } from "@/lib/iam";
import { listRuns, type Run } from "@/lib/dpdpa/runs";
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

const strong = { font: "600 14px/20px var(--font-sans)", color: "var(--ink)" } as const;

/** What Home's address carries. Kept for old links to /home?connect=…, which now go to Services. */
export type HomeSearch = { connect?: string };

/** The latest few requests and their status, with the way to Services. */
async function RequestsPreview({ user }: { user: Viewer }) {
  const mine = await listMine(user.email, 3);
  return (
    <section style={{ ...card, flex: "1 1 320px", minWidth: 0 }} aria-labelledby="requests-preview">
      <div style={cardHead}>
        <h2 id="requests-preview" style={h2}>
          Your requests
        </h2>
        <Link href="/services#requests" className="link-action">
          All requests
        </Link>
      </div>
      {mine.length ? (
        <RequestList queries={mine} compact />
      ) : (
        <p style={{ margin: 0, ...muted }}>None yet. Ask for any of PineBrook&apos;s services and follow it here.</p>
      )}
      <Link href="/services#request" className="pb-btn pb-btn--outline pb-btn--md" style={{ alignSelf: "flex-start", textDecoration: "none" }}>
        Send a Request
      </Link>
    </section>
  );
}

/** Four of the ten services, with the way to all of them. */
function ServicesPreview() {
  return (
    <section style={card} aria-labelledby="services-preview">
      <div style={cardHead}>
        <h2 id="services-preview" style={h2}>
          Services
        </h2>
        <Link href="/services" className="link-action">
          All ten services
        </Link>
      </div>
      <ServiceTiles compact limit={4} />
    </section>
  );
}

function RunRow({ run, href }: { run: Run; href: string }) {
  const result = runResult(run);
  return (
    <Link href={href} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 16px", minHeight: 44, textDecoration: "none", ...row }}>
      <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <span style={{ ...strong, fontFamily: "var(--font-mono)", overflowWrap: "anywhere" }}>{run.site}</span>
        <span style={muted}>
          {when(run.createdAt)}
          {result.sub ? ` · ${result.sub}` : ""}
        </span>
      </span>
      <StatusDot color={result.colour}>{run.kind === "scan" && run.score !== null ? `${run.score} / 100` : result.text}</StatusDot>
    </Link>
  );
}

/** A guest's checks, or a client's scans: the latest three, with the way to run another. */
async function DpdpaPreview({ user, guest }: { user: Viewer; guest: boolean }) {
  const runs = await listRuns(
    guest ? { kind: "preview", email: user.email, limit: 3 } : { kind: "scan", email: user.email, organisationId: user.organisationId, limit: 3 },
  );
  return (
    <section style={{ ...card, flex: "1 1 320px", minWidth: 0 }} aria-labelledby="dpdpa-preview">
      <div style={cardHead}>
        <h2 id="dpdpa-preview" style={h2}>
          {guest ? "Your readiness checks" : "Your DPDPA scans"}
        </h2>
        <Link href={guest ? "/dpdpa?new=1" : "/dpdpa/new"} className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
          {guest ? "Check My Website" : "New Scan"}
        </Link>
      </div>
      {runs.length ? (
        runs.map((run) => (
          <RunRow
            key={run.jobId}
            run={run}
            href={guest ? `/dpdpa?${new URLSearchParams({ check: run.jobId })}` : run.scanId ? `/dpdpa/scans/${encodeURIComponent(run.scanId)}` : `/dpdpa/jobs/${encodeURIComponent(run.jobId)}`}
          />
        ))
      ) : (
        <p style={{ margin: 0, ...muted }}>
          {guest
            ? "Answer the readiness assessment, ten areas of the DPDP Act, 2023 and Rules, 2025, and we check your website's public pages too."
            : "Scan your websites against 25 controls from the DPDP Act, 2023 and Rules, 2025. Every report stays here."}
        </p>
      )}
      {runs.length ? (
        <Link href="/dpdpa" className="link-action">
          {guest ? "All your checks" : "All your scans"}
        </Link>
      ) : null}
    </section>
  );
}

export function GuestHome({ user, services, readiness }: { user: Viewer; services: boolean; readiness: boolean }) {
  const name = (user.name || user.email.split("@")[0]).split(/\s+/)[0];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <section style={cardSelected} aria-labelledby="welcome">
        <h2 id="welcome" style={h2}>
          Welcome, {name}. You are signed in as a guest.
        </h2>
        <p style={{ margin: 0, ...muted }}>
          Here is your work with PineBrook so far. Ask for any service and follow it here; an admin can give you more access. If you already work with
          PineBrook, ask for access from Services.
        </p>
      </section>
      <div style={columns}>
        {readiness ? <DpdpaPreview user={user} guest /> : null}
        {services ? <RequestsPreview user={user} /> : null}
      </div>
      {services ? <ServicesPreview /> : null}
    </div>
  );
}

export async function ClientHome({ user, status, scanner, services }: { user: Viewer; status: boolean; scanner: boolean; services: boolean }) {
  const [organisation, people] = user.organisationId
    ? await Promise.all([getOrganisation(user.organisationId), listOrganisationUsers(user.organisationId)])
    : [null, []];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={columns}>
        {scanner ? <DpdpaPreview user={user} guest={false} /> : null}
        {services ? <RequestsPreview user={user} /> : null}
      </div>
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
          <section style={card} aria-labelledby="people">
            <h2 id="people" style={h2}>
              People with access
            </h2>
            {people.map((person) => (
              <div key={person.email} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 16px", ...row }}>
                <span style={strong}>{person.name}</span>
                <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)", overflowWrap: "anywhere" }}>{person.email}</span>
              </div>
            ))}
          </section>
        </div>
        {status ? <PublicServices /> : null}
      </div>
      {services ? <ServicesPreview /> : null}
    </div>
  );
}
