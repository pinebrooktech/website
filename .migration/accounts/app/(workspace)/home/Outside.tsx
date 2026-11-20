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
        <p style={{ margin: 0, ...muted }}>No requests yet.</p>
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
          All services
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

type PreviewProps = { id: string; title: string; action: string; href: string; allHref: string; empty: string; runs: Run[]; open: (run: Run) => string; all: string };

function PreviewCard({ id, title, action, href, allHref, empty, runs, open, all }: PreviewProps) {
  return (
    <section style={{ ...card, flex: "1 1 320px", minWidth: 0 }} aria-labelledby={id}>
      <div style={cardHead}>
        <h2 id={id} style={h2}>
          {title}
        </h2>
        <Link href={href} className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
          {action}
        </Link>
      </div>
      {runs.length ? runs.map((run) => <RunRow key={run.jobId} run={run} href={open(run)} />) : <p style={{ margin: 0, ...muted }}>{empty}</p>}
      {runs.length ? (
        <Link href={allHref} className="link-action">
          {all}
        </Link>
      ) : null}
    </section>
  );
}

/** The person's latest readiness checks, with the way to take another. */
async function ReadinessPreview({ user }: { user: Viewer }) {
  const runs = await listRuns({ kind: "preview", email: user.email, limit: 3 });
  return (
    <PreviewCard
      id="readiness-preview"
      title="Your readiness checks"
      action="New Check"
      href="/readiness?new=1"
      allHref="/readiness"
      empty="No checks yet."
      runs={runs}
      open={(run) => `/readiness?${new URLSearchParams({ check: run.jobId })}`}
      all="All your checks"
    />
  );
}

/** A client's latest DPDPA scans, with the way to run another. */
async function ScannerPreview({ user }: { user: Viewer }) {
  const runs = await listRuns({ kind: "scan", email: user.email, organisationId: user.organisationId, limit: 3 });
  return (
    <PreviewCard
      id="dpdpa-preview"
      title="Your DPDPA scans"
      action="New Scan"
      href="/dpdpa/new"
      allHref="/dpdpa"
      empty="No scans yet."
      runs={runs}
      open={(run) => (run.scanId ? `/dpdpa/scans/${encodeURIComponent(run.scanId)}` : `/dpdpa/jobs/${encodeURIComponent(run.jobId)}`)}
      all="All your scans"
    />
  );
}

export function GuestHome({ user, services, readiness }: { user: Viewer; services: boolean; readiness: boolean }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={columns}>
        {readiness ? <ReadinessPreview user={user} /> : null}
        {services ? <RequestsPreview user={user} /> : null}
      </div>
      {services ? <ServicesPreview /> : null}
    </div>
  );
}

export async function ClientHome({ user, status, scanner, readiness, services }: { user: Viewer; status: boolean; scanner: boolean; readiness: boolean; services: boolean }) {
  const [organisation, people] = user.organisationId
    ? await Promise.all([getOrganisation(user.organisationId), listOrganisationUsers(user.organisationId)])
    : [null, []];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={columns}>
        {scanner ? <ScannerPreview user={user} /> : null}
        {readiness ? <ReadinessPreview user={user} /> : null}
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
              <p style={{ margin: 0, ...muted }}>Not linked to an organisation yet.</p>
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
