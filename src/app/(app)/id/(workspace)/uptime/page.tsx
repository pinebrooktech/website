import Link from "next/link";
import { Button } from "@/components/app/Button";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { Status, Timeline, UptimeBars, card, cardHead, cardSelected, h2, label, mono, muted, row } from "@/components/app/parts";
import { CONFIRM_AFTER, readSnapshot } from "@/lib/uptime/engine";
import { configured } from "@/lib/uptime/db";
import {
  bars,
  incidentTitle,
  medianResponse,
  ms,
  inSentence,
  percent,
  startedLabel,
  stateOf,
  timeline,
  uptimeRatio,
} from "@/lib/uptime/view";
import { Denied } from "@/components/app/Page";
import { pageAccess } from "@/lib/session";
import { can } from "@/lib/access";
import { Flash } from "@/components/app/Page";
import { archiveMonitor, checkNow, createMonitor, deleteMonitor, editMonitor, postUpdate, restoreMonitor, setPaused } from "./actions";
import { appPath } from "@/lib/paths";

export const metadata = { title: "Uptime monitor" };
export const dynamic = "force-dynamic";

const COLUMNS = "minmax(0, 1.5fr) 70px 100px minmax(110px, 1fr) 64px 70px";
const FILTERS = [
  { key: "all", text: "All" },
  { key: "public", text: "Customer-facing" },
  { key: "internal", text: "Internal" },
];

const field = { display: "flex", flexDirection: "column", gap: 8, minWidth: 0 } as const;
const fieldLabel = { font: "var(--text-button)", color: "var(--ink)" } as const;
const control = {
  minHeight: 44,
  width: "100%",
  padding: "0 12px",
  background: "var(--field)",
  border: "1px solid transparent",
  borderRadius: "var(--radius-xl)",
  boxShadow: "var(--neu-inset)",
  font: "var(--text-body-sm)",
  color: "var(--ink)",
} as const;
const statCard = { ...card, flex: "1 1 200px", minWidth: 0, gap: 4, textDecoration: "none" } as const;
const statValue = { font: "var(--text-stat)", color: "var(--ink)" } as const;
const rowAction = { height: 32, padding: "0 8px" } as const;

export default async function UptimePage({
  searchParams,
}: {
  searchParams: Promise<{ show?: string; error?: string; saved?: string; edit?: string; formError?: string }>;
}) {
  const { show = "all", error, saved, edit, formError } = await searchParams;
  const { user, allowed } = await pageAccess("uptime", appPath("/uptime"));
  if (!allowed) return <Denied title="Uptime" accent="monitor." />;
  const canDelete = can(user!.role, "delete");
  const snapshot = await readSnapshot();
  const { incidents } = snapshot;
  const monitors = snapshot.monitors.filter(({ config }) => !config.archived);
  const archived = snapshot.monitors.filter(({ config }) => config.archived);
  const editing = monitors.find(({ config }) => config.id === edit)?.config;

  const active = monitors.filter(({ config }) => !config.paused);
  const upCount = active.filter(({ data }) => data.status === "up").length;
  const downCount = active.filter(({ data }) => data.status === "down").length;
  const degradedCount = active.filter(({ data }) => data.status === "degraded").length;
  const open = incidents.filter((incident) => incident.resolvedAt === null);
  const ratio = uptimeRatio(monitors.map(({ data }) => data));
  const median = medianResponse(monitors.map(({ data }) => data));
  const lastCheck = Math.max(0, ...monitors.map(({ data }) => data.last?.t ?? 0));
  const shown = monitors.filter(({ config }) => show === "all" || (show === "public") === config.public);

  const trouble = [downCount && `${downCount} down`, degradedCount && `${degradedCount} degraded`].filter(Boolean).join(", ");

  return (
    <main
      data-theme="light"
      style={{
        flex: "999 1 560px",
        minWidth: 0,
        padding: 32,
        background: "var(--surface)",
        color: "var(--text)",
        display: "flex",
        flexDirection: "column",
        gap: 24,
      }}
    >
      <header className="page-head" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>Operations</span>
          <h1 style={{ margin: 0, font: "var(--text-h3)", color: "var(--ink)" }}>
            Uptime <span style={{ color: "var(--accent-text)" }}>monitor.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
          <Link href={appPath("/status")} className="link-action">
            Service status
          </Link>
          <form action={checkNow}>
            <Button type="submit" variant="outline" disabled={active.length === 0}>
              Check Now
            </Button>
          </form>
          <a href="#new" className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
            New Monitor
          </a>
        </div>
      </header>

      <Flash saved={saved} error={error} />
      {configured ? null : (
        <p role="status" style={{ ...cardSelected, margin: 0, ...muted, color: "var(--ink)" }}>
          No database is connected, so monitors cannot be saved. Set DATABASE_URL to a Neon Postgres connection string.
        </p>
      )}

      <section style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
        <a href="#monitors" style={statCard}>
          <span style={label}>Monitors up</span>
          <span style={statValue}>
            {upCount} of {active.length}
          </span>
          <span style={muted}>{trouble || (active.length ? "Nothing failing" : "No active monitors")}</span>
        </a>
        <a href="#incidents" style={statCard}>
          <span style={label}>Open incidents</span>
          <span style={statValue}>{open.length}</span>
          <span style={muted}>
            {open.length ? `Since ${inSentence(startedLabel(Math.min(...open.map((incident) => incident.startedAt))))}` : "None open"}
          </span>
        </a>
        <a href="#monitors" style={statCard}>
          <span style={label}>Uptime, 30 days</span>
          <span style={statValue}>{ratio === null ? "n/a" : percent(ratio)}</span>
          <span style={muted}>All monitors</span>
        </a>
        <a href="#monitors" style={statCard}>
          <span style={label}>Median response</span>
          <span style={statValue}>{ms(median)}</span>
          <span style={muted}>Last 24 hours</span>
        </a>
      </section>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 24 }}>
        <div style={{ flex: "999 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
          <section id="monitors" style={card}>
            <div style={cardHead}>
              <h2 style={h2}>Monitors</h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {FILTERS.map((filter) => {
                  const on = filter.key === show;
                  return (
                    <Link
                      key={filter.key}
                      href={filter.key === "all" ? appPath("/uptime") : appPath(`/uptime?show=${filter.key}`)}
                      aria-current={on ? "true" : undefined}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        minHeight: 44,
                        padding: "0 16px",
                        border: "1px solid transparent",
                        borderRadius: "var(--radius-full)",
                        background: on ? "var(--primary-fill)" : "var(--neu-fill)",
                        boxShadow: on ? "inset 2px 2px 6px rgb(0 40 100 / 0.5), inset -1px -1px 3px rgb(255 255 255 / 0.2)" : "var(--neu-raised-sm)",
                        font: "var(--text-button)",
                        color: on ? "var(--on-primary)" : "var(--ink)",
                        textDecoration: "none",
                      }}
                    >
                      {filter.text}
                    </Link>
                  );
                })}
              </div>
            </div>

            {shown.length === 0 ? (
              <p style={{ margin: 0, ...row, ...muted }}>
                {monitors.length === 0 ? "No monitors yet. Add the first URL to check." : "No monitors in this group."}
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <div style={{ minWidth: 640, display: "flex", flexDirection: "column" }}>
                  <div style={{ display: "grid", gridTemplateColumns: COLUMNS, gap: 12, padding: "8px 0" }}>
                    {["Monitor", "Check", "State", "Last 30 days", "Uptime", "Response"].map((heading) => (
                      <span key={heading} style={label}>
                        {heading}
                      </span>
                    ))}
                  </div>
                  {shown.map(({ config, data }) => {
                    const state = stateOf(config, data);
                    const own = uptimeRatio([data]);
                    const failing = !config.paused && data.last?.result === "down";
                    return (
                      <div
                        key={config.id}
                        style={{
                          display: "grid",
                          gridTemplateColumns: COLUMNS,
                          gap: 12,
                          alignItems: "center",
                          padding: "12px 0",
                          borderTop: "1px solid var(--rule)",
                        }}
                      >
                        <div style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
                          <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" }}>
                            {config.name}
                          </span>
                          <span
                            title={config.url}
                            style={{
                              font: "400 13px/20px var(--font-mono)",
                              color: "var(--text-muted)",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {config.url.replace(/^https:\/\//, "").replace(/\/$/, "")}
                          </span>
                          {failing ? (
                            <span style={{ font: "500 12px/16px var(--font-sans)", color: "var(--danger)" }}>{data.last?.detail}</span>
                          ) : null}
                          <div style={{ display: "flex", flexWrap: "wrap", marginLeft: -8 }}>
                            <Link
                              href={appPath(`/uptime?edit=${config.id}#new`)}
                              className="pb-btn pb-btn--ghost pb-btn--md"
                              style={{ ...rowAction, textDecoration: "none" }}
                              aria-label={`Edit ${config.name}`}
                            >
                              Edit
                            </Link>
                            <form action={setPaused}>
                              <input type="hidden" name="id" value={config.id} />
                              <input type="hidden" name="paused" value={String(!config.paused)} />
                              <Button
                                type="submit"
                                variant="ghost"
                                style={rowAction}
                                aria-label={`${config.paused ? "Resume" : "Pause"} ${config.name}`}
                              >
                                {config.paused ? "Resume" : "Pause"}
                              </Button>
                            </form>
                            <form action={archiveMonitor}>
                              <input type="hidden" name="id" value={config.id} />
                              <Button type="submit" variant="ghost" style={rowAction} aria-label={`Archive ${config.name}`}>
                                Archive
                              </Button>
                            </form>
                            {canDelete ? (
                              <form action={deleteMonitor}>
                                <input type="hidden" name="id" value={config.id} />
                                <ConfirmButton message={`Delete ${config.name} and its history for good? This cannot be undone.`}>
                                  Delete
                                </ConfirmButton>
                              </form>
                            ) : null}
                          </div>
                        </div>
                        <div>
                          <span
                            style={{
                              display: "inline-block",
                              padding: "2px 8px",
                              borderRadius: "var(--radius-full)",
                              border: "1px solid var(--edge)",
                              font: "400 12px/16px var(--font-mono)",
                              color: "var(--ink)",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {config.keyword ? "Keyword" : config.url.startsWith("https:") ? "HTTPS" : "HTTP"}
                          </span>
                        </div>
                        <div>
                          <Status tone={state.tone}>{state.text}</Status>
                        </div>
                        <UptimeBars
                          bars={bars(data)}
                          label={`${config.name}, ${own === null ? "no checks yet" : `${percent(own)} uptime over 30 days`}`}
                        />
                        <span style={mono}>{own === null ? "n/a" : percent(own)}</span>
                        <span style={mono}>{data.last && data.last.result !== "down" ? ms(data.last.ms) : "n/a"}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>
              {lastCheck ? `Last checked ${inSentence(startedLabel(lastCheck))}` : "No checks have run yet"}
            </span>
          </section>

          {archived.length ? (
            <section style={card} aria-labelledby="archived">
              <h2 id="archived" style={h2}>
                Archived monitors
              </h2>
              <p style={{ margin: 0, ...muted }}>
                Not checked and not shown anywhere else. Restoring brings a monitor back paused.
                {canDelete ? "" : " Only admins can delete."}
              </p>
              {archived.map(({ config }) => (
                <div
                  key={config.id}
                  data-monitor={config.id}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px 16px",
                    ...row,
                  }}
                >
                  <span style={{ minWidth: 0, display: "flex", flexDirection: "column" }}>
                    <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)", overflowWrap: "anywhere" }}>
                      {config.name}
                    </span>
                    <span style={{ font: "400 12px/16px var(--font-mono)", color: "var(--text-muted)", overflowWrap: "anywhere" }}>
                      {config.url}
                    </span>
                  </span>
                  <span className="inline-form">
                    <form action={restoreMonitor}>
                      <input type="hidden" name="id" value={config.id} />
                      <Button type="submit" variant="outline" aria-label={`Restore ${config.name}`}>
                        Restore
                      </Button>
                    </form>
                    {canDelete ? (
                      <form action={deleteMonitor}>
                        <input type="hidden" name="id" value={config.id} />
                        <ConfirmButton message={`Delete ${config.name} and its history for good? This cannot be undone.`}>
                          Delete
                        </ConfirmButton>
                      </form>
                    ) : null}
                  </span>
                </div>
              ))}
            </section>
          ) : null}
        </div>

        <div id="incidents" style={{ flex: "1 1 320px", minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>
          {open.map((incident) => (
            <section key={incident.id} style={cardSelected}>
              <div style={cardHead}>
                <h2 style={h2}>{incidentTitle(incident)}</h2>
                <Status tone={incident.severity === "down" ? "bad" : "warn"}>{incident.severity === "down" ? "Down" : "Degraded"}</Status>
              </div>
              {[
                ["Started", startedLabel(incident.startedAt)],
                ["Service status", incident.public ? "Shown to clients" : "Internal only"],
              ].map(([name, value]) => (
                <div key={name} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 16, ...muted }}>
                  <span>{name}</span>
                  <span style={{ color: "var(--ink)", textAlign: "right" }}>{value}</span>
                </div>
              ))}
              <Timeline events={timeline(incident)} />
              <form action={postUpdate} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <input type="hidden" name="id" value={incident.id} />
                <label style={field}>
                  <span style={fieldLabel}>Update</span>
                  <textarea name="text" required rows={2} maxLength={500} style={{ ...control, padding: 12, resize: "vertical" }} />
                </label>
                <div>
                  <Button type="submit">Post Update</Button>
                </div>
              </form>
            </section>
          ))}

          <section id="new" style={card}>
            <h2 style={h2}>{editing ? `Edit ${editing.name}` : "New monitor"}</h2>
            {formError ? (
              <p role="alert" style={{ margin: 0, font: "var(--text-button)", color: "var(--danger)" }}>
                {formError}
              </p>
            ) : null}
            <form
              key={editing?.id ?? "new"}
              action={editing ? editMonitor : createMonitor}
              style={{ display: "flex", flexDirection: "column", gap: 16 }}
            >
              {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
              <label style={field}>
                <span style={fieldLabel}>Name</span>
                <input name="name" required maxLength={80} placeholder="Accounts web app" defaultValue={editing?.name} style={control} />
              </label>
              <label style={field}>
                <span style={fieldLabel}>URL</span>
                <input
                  name="url"
                  required
                  inputMode="url"
                  placeholder="https://example.com/healthz"
                  defaultValue={editing?.url}
                  style={{ ...control, fontFamily: "var(--font-mono)" }}
                />
                <span style={{ font: "var(--text-body-sm)", color: "var(--text-muted)" }}>
                  Use a route that answers without a database query. Each check is a real request, and one that reaches a serverless database keeps it awake.
                </span>
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}>
                <label style={field}>
                  <span style={fieldLabel}>Method</span>
                  <select name="method" defaultValue={editing?.method ?? "GET"} style={control}>
                    <option>GET</option>
                    <option>HEAD</option>
                  </select>
                </label>
                <label style={field}>
                  <span style={fieldLabel}>Expected status</span>
                  <input
                    name="expect"
                    type="number"
                    min={100}
                    max={599}
                    placeholder="Any 2xx or 3xx"
                    defaultValue={editing?.expect ?? undefined}
                    style={control}
                  />
                </label>
                <label style={field}>
                  <span style={fieldLabel}>Slow after (ms)</span>
                  <input name="slow" type="number" min={50} max={30000} defaultValue={editing?.slowMs ?? 1000} style={control} />
                </label>
                <label style={field}>
                  <span style={fieldLabel}>Timeout (s)</span>
                  <input
                    name="timeout"
                    type="number"
                    min={1}
                    max={30}
                    defaultValue={editing ? editing.timeoutMs / 1000 : 10}
                    style={control}
                  />
                </label>
              </div>
              <label style={field}>
                <span style={fieldLabel}>Body must contain</span>
                <input name="keyword" maxLength={200} placeholder="Optional, GET only" defaultValue={editing?.keyword} style={control} />
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 44, ...fieldLabel }}>
                <input
                  type="checkbox"
                  name="public"
                  defaultChecked={editing?.public}
                  style={{ width: 20, height: 20, accentColor: "var(--primary)" }}
                />
                Show to clients on the service status page
              </label>
              <div className="inline-form">
                <Button type="submit" disabled={!configured}>
                  {editing ? "Save Monitor" : "Add Monitor"}
                </Button>
                {editing ? <Link href={appPath("/uptime")}>Cancel</Link> : null}
              </div>
            </form>
          </section>

          <section style={card}>
            <h2 style={h2}>Alert rules</h2>
            {[
              [`Down for ${CONFIRM_AFTER} checks`, "Open an incident and mark the monitor down"],
              [`Slow for ${CONFIRM_AFTER} checks`, "Open an incident and mark the monitor degraded"],
              ["Next passing check", "Resolve the incident"],
              ["Incident opens or resolves", process.env.ALERT_WEBHOOK_URL ? "Post to the alert webhook" : "No alert webhook is set"],
            ].map(([trigger, effect]) => (
              <div key={trigger} style={{ display: "flex", flexDirection: "column", gap: 2, ...row }}>
                <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{trigger}</span>
                <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{effect}</span>
              </div>
            ))}
          </section>
        </div>
      </div>
    </main>
  );
}
