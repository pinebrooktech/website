import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { runResult, scanHref, scoreColour, when } from "@/components/app/dpdpa";
import { FullAccess } from "@/components/app/FullAccess";
import { RequestList } from "@/components/app/Services";
import { Status, StatusDot, card, cardHead, cardSelected, h2, label, muted, row, strong } from "@/components/app/parts";
import { GUEST_FREE_SCANS } from "@/lib/dpdpa/access";
import { listRuns, syncRuns, type Run } from "@/lib/dpdpa/runs";
import { getOrganisation, listOrganisationUsers } from "@/lib/iam";
import { listMine, queryFor } from "@/lib/queries";
import { ACCESS_LINK } from "@/lib/queries-links";
import { SOLUTIONS, slugOf } from "@/lib/services/catalogue";
import type { Viewer } from "@/lib/session";
import { readSnapshot } from "@/lib/uptime/engine";
import { incidentTitle, stateOf } from "@/lib/uptime/view";
import { Pips } from "../dpdpa/Guest";
import { appPath } from "@/lib/paths";

/** What Home's address carries. Kept for old links to /home?connect=…, which now go to Services. */

/** A card on the Home grid: tighter than the app's default card, and it clips rather than grows. */
const tile = { ...card, padding: 18, gap: 8, minWidth: 0, minHeight: 0, overflow: "hidden" } as const;

function RunRow({ run, href }: { run: Run; href: string }) {
  const result = runResult(run);
  return (
    <Link href={href} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "2px 12px", minHeight: 44, textDecoration: "none", ...row, paddingTop: 8 }}>
      <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <span style={{ ...strong, fontFamily: "var(--font-mono)", overflowWrap: "anywhere" }}>{run.site}</span>
        <span style={muted}>{when(run.createdAt)}</span>
      </span>
      {run.kind === "scan" && run.score !== null ? <StatusDot color={scoreColour(run.score)}>{run.score} / 100</StatusDot> : <StatusDot color={result.colour}>{result.text}</StatusDot>}
    </Link>
  );
}

type Caller = Parameters<typeof syncRuns>[0];

/**
 * Brings runs up to date with the scanner, which is slow, after the rest of the page has gone out. Until then the
 * same card is shown from the stored rows (a copy, because the sync updates the runs in place).
 */
async function Synced({ runs, caller, children }: { runs: Run[]; caller: Caller; children: (synced: Run[]) => ReactNode }) {
  return <>{children(await syncRuns(caller, runs))}</>;
}

function Streamed({ runs, caller, children }: { runs: Run[]; caller: Caller; children: (shown: Run[]) => ReactNode }) {
  return (
    <Suspense fallback={children(runs.map((run) => ({ ...run })))}>
      <Synced runs={runs} caller={caller}>
        {children}
      </Synced>
    </Suspense>
  );
}

const checkHref = (run: Run) => appPath(`/readiness?${new URLSearchParams({ check: run.jobId })}`);

/** A card of the latest runs. The action is left out where the page header already has it. */
function RunsCard({ id, title, action, href, allHref, runs, open }: { id: string; title: string; action?: string; href?: string; allHref: string; runs: Run[]; open: (run: Run) => string }) {
  return (
    <section style={tile} aria-labelledby={id} data-home={id}>
      <div style={cardHead}>
        <h2 id={id} style={h2}>
          {title}
        </h2>
        {action && href ? (
          <Link href={href} className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
            {action}
          </Link>
        ) : null}
      </div>
      {runs.slice(0, 3).map((run) => (
        <RunRow key={run.jobId} run={run} href={open(run)} />
      ))}
      <Link href={allHref} className="link-action">
        See all
      </Link>
    </section>
  );
}

/** The ten services as small tiles that open the request form with the service chosen. */
function ServiceChips({ limit = 6 }: { limit?: number }) {
  return (
    <section style={tile} aria-labelledby="services-preview" data-home="services-preview">
      <div style={cardHead}>
        <h2 id="services-preview" style={h2}>
          Services
        </h2>
        <Link href={appPath("/services")} className="link-action">
          All services
        </Link>
      </div>
      <ul className="chips">
        {SOLUTIONS.slice(0, limit).map((item) => (
          <li key={item.title}>
            <Link href={appPath(`/services?request=${slugOf(item.title)}#request`)}>
              <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d={item.icon} />
              </svg>
              <span>{item.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RequestsCard({ queries }: { queries: Awaited<ReturnType<typeof listMine>> }) {
  return (
    <section style={tile} aria-labelledby="requests-preview" data-home="requests-preview">
      <div style={cardHead}>
        <h2 id="requests-preview" style={h2}>
          Your requests
        </h2>
        <Link href={appPath("/services#requests")} className="link-action">
          All requests
        </Link>
      </div>
      <RequestList queries={queries} compact />
    </section>
  );
}

/** Only monitors shown to clients: the same view clients get on /status. Null when there is nothing to show. */
async function publicServices() {
  const { monitors, incidents } = await readSnapshot();
  const shown = monitors.filter(({ config }) => config.public && !config.paused && !config.archived);
  const ids = new Set(shown.map(({ config }) => config.id));
  const open = incidents.filter((incident) => incident.resolvedAt === null && ids.has(incident.monitorId));
  return shown.length ? { shown, open } : null;
}

type PublicServices = NonNullable<Awaited<ReturnType<typeof publicServices>>>;

function StatusCard({ data }: { data: PublicServices }) {
  return (
    <section style={{ ...(data.open.length ? { ...cardSelected, padding: 18, gap: 8, minWidth: 0, minHeight: 0, overflow: "hidden" } : tile) }} aria-labelledby="service-status" data-home="service-status">
      <div style={cardHead}>
        <h2 id="service-status" style={h2}>
          Service status
        </h2>
        <Link href={appPath("/status")} className="link-action">
          Status page
        </Link>
      </div>
      {data.open.slice(0, 1).map((incident) => (
        <p key={incident.id} style={{ margin: 0, ...strong }}>
          {incidentTitle(incident)}
        </p>
      ))}
      {data.shown.slice(0, 4).map(({ config, data: state }) => {
        const shown = stateOf(config, state);
        return (
          <div key={config.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, ...row, paddingTop: 8 }}>
            <span style={{ minWidth: 0, ...strong, overflowWrap: "anywhere" }}>{config.name}</span>
            <Status tone={shown.tone}>{shown.text}</Status>
          </div>
        );
      })}
    </section>
  );
}

/**
 * A guest's Home: their free scans first, then the readiness check, requests they have sent, the way to
 * full access and the services. Cards that would be empty (no requests yet) are left out.
 */
export async function GuestHome({ user, services, readiness, scanner, used }: { user: Viewer; services: boolean; readiness: boolean; scanner: boolean; used: number }) {
  // `used` is the free scans spent, read once by the page for its header.
  const caller = { email: user.email, admin: false };
  const [scans, checks, requests, help] = await Promise.all([
    scanner ? listRuns({ kind: "scan", email: user.email, limit: 3 }) : Promise.resolve([]),
    readiness ? listRuns({ kind: "preview", email: user.email, limit: 3 }) : Promise.resolve([]),
    services ? listMine(user.email, 3) : Promise.resolve([]),
    queryFor(ACCESS_LINK, user.email),
  ]);
  const left = Math.max(0, GUEST_FREE_SCANS - used);
  return (
    <div className="home-grid">
      {scanner ? (
        <section style={tile} aria-labelledby="free-scans" data-home="free-scans">
          <div style={cardHead}>
            <h2 id="free-scans" style={h2}>
              Free scans
            </h2>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
              <Pips used={used} />
              <span style={muted}>{left} left</span>
            </span>
          </div>
          {scans.length ? (
            <Streamed runs={scans} caller={caller}>
              {(shown) => shown.map((run) => <RunRow key={run.jobId} run={run} href={scanHref(run)} />)}
            </Streamed>
          ) : (
            <p style={{ margin: 0, ...muted }}>No scans yet. Use New Scan above.</p>
          )}
        </section>
      ) : null}
      {scanner ? <FullAccess query={help} from={appPath("/home")} title={left === 0 ? "Free scans used" : "Get full access"} /> : null}
      {readiness ? (
        checks.length ? (
          <RunsCard id="readiness-preview" title="Readiness checks" action="New Check" href={appPath("/readiness?new=1")} allHref={appPath("/readiness")} runs={checks} open={checkHref} />
        ) : (
          <section style={tile} aria-labelledby="readiness-preview" data-home="readiness-preview">
            <h2 id="readiness-preview" style={h2}>
              Readiness check
            </h2>
            <p style={{ margin: 0, ...muted }}>Answer a few questions and see where you stand, area by area.</p>
            <Link href={appPath("/readiness?new=1")} className="pb-btn pb-btn--outline pb-btn--md" style={{ alignSelf: "flex-start", textDecoration: "none" }}>
              Start the Check
            </Link>
          </section>
        )
      ) : null}
      {requests.length ? <RequestsCard queries={requests} /> : null}
      {services ? <ServiceChips /> : null}
    </div>
  );
}

/**
 * A client's Home: one screen, a grid of cards, nothing to scroll. Each card is left out when it has nothing
 * to show: a client with no readiness checks has no readiness card, and the sidebar still reaches Readiness.
 */
export async function ClientHome({ user, status, scanner, readiness, services }: { user: Viewer; status: boolean; scanner: boolean; readiness: boolean; services: boolean }) {
  const caller = { email: user.email, admin: false };
  const [organisation, people, scans, checks, requests, published] = await Promise.all([
    user.organisationId ? getOrganisation(user.organisationId) : Promise.resolve(null),
    user.organisationId ? listOrganisationUsers(user.organisationId) : Promise.resolve([]),
    scanner ? listRuns({ kind: "scan", email: user.email, organisationId: user.organisationId, limit: 3 }) : Promise.resolve([]),
    readiness ? listRuns({ kind: "preview", email: user.email, limit: 3 }) : Promise.resolve([]),
    services ? listMine(user.email, 3) : Promise.resolve([]),
    status ? publicServices() : Promise.resolve(null),
  ]);
  // How many cards there are decides the columns, so four fill a 2 by 2 and five or six a 3 by 2.
  const count = [scans.length, checks.length, requests.length, organisation || people.length, published, services].filter(Boolean).length;
  return (
    <div className="home-grid home-grid--fit" data-count={count}>
      {scans.length ? (
        <Streamed runs={scans} caller={caller}>
          {(shown) => <RunsCard id="dpdpa-preview" title="Website scans" allHref={appPath("/dpdpa")} runs={shown} open={scanHref} />}
        </Streamed>
      ) : null}
      {checks.length ? <RunsCard id="readiness-preview" title="Readiness checks" action="New Check" href={appPath("/readiness?new=1")} allHref={appPath("/readiness")} runs={checks} open={checkHref} /> : null}
      {requests.length ? <RequestsCard queries={requests} /> : null}
      {organisation || people.length ? (
        <section style={tile} aria-labelledby="organisation" data-home="organisation">
          <h2 id="organisation" style={h2}>
            {organisation?.name ?? "Your organisation"}
          </h2>
          {organisation ? (
            <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "1fr", gap: 8 }}>
              {organisation.domain ? (
                <div>
                  <dt style={label}>Email domain</dt>
                  <dd style={{ margin: 0, font: "500 14px/20px var(--font-mono)", color: "var(--ink)" }}>{organisation.domain}</dd>
                </div>
              ) : null}
              <div>
                <dt style={label}>PineBrook contact</dt>
                <dd style={{ margin: 0, font: "var(--text-body-sm)", color: "var(--ink)", overflowWrap: "anywhere" }}>{organisation.contactEmail || "it@pinebrooktechnologies.com"}</dd>
              </div>
            </dl>
          ) : null}
          {people.length ? (
            <ul className="people">
              {people.slice(0, 6).map((person) => (
                <li key={person.email} title={`${person.name} · ${person.email}`}>
                  {person.name
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join("")
                    .toUpperCase()}
                </li>
              ))}
              {people.length > 6 ? <li>+{people.length - 6}</li> : null}
            </ul>
          ) : null}
        </section>
      ) : null}
      {published ? <StatusCard data={published} /> : null}
      {services ? <ServiceChips /> : null}
    </div>
  );
}
