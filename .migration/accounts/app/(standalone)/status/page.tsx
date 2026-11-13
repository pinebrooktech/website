import { Status, Timeline, UptimeBars, card, cardHead, cardSelected, h2, mono, muted, row } from "@/components/parts";
import { readSnapshot } from "@/lib/uptime/engine";
import { bars, dateOnly, incidentTitle, percent, resolvedSummary, stamp, stateOf, timeline, uptimeRatio } from "@/lib/uptime/view";

export const metadata = { title: "Status" };
export const dynamic = "force-dynamic";

const NUMBER_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const count = (n: number, noun: string) => `${NUMBER_WORDS[n] ?? n} ${noun}${n === 1 ? " is" : "s are"}`;

function headline(total: number, down: number, degraded: number): [string, string] {
  if (total === 0) return ["Nothing is being", "monitored yet."];
  if (down) return [count(down, "service"), "down."];
  if (degraded) return [count(degraded, "service"), "degraded."];
  return ["All services are", "operational."];
}

export default async function StatusPage() {
  const snapshot = await readSnapshot();
  const services = snapshot.monitors.filter(({ config }) => config.public && !config.paused);
  const incidents = snapshot.incidents.filter((incident) => incident.public);
  const open = incidents.filter((incident) => incident.resolvedAt === null);
  const past = incidents.filter((incident) => incident.resolvedAt !== null).slice(0, 10);
  const lastCheck = Math.max(0, ...services.map(({ data }) => data.last?.t ?? 0));

  const overall = !services.length
    ? "var(--text-muted)"
    : services.some(({ data }) => data.status === "down")
      ? "var(--danger)"
      : services.some(({ data }) => data.status === "degraded")
        ? "var(--status-warn)"
        : "var(--status-ok)";

  const [lead, accent] = headline(
    services.length,
    services.filter(({ data }) => data.status === "down").length,
    services.filter(({ data }) => data.status === "degraded").length,
  );

  return (
    <div style={{ minHeight: "100dvh", fontFamily: "var(--font-sans)", display: "flex", flexDirection: "column" }}>
      <div data-theme="dark" style={{ background: "var(--surface)", color: "var(--text)" }}>
        <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "20px 5%", borderBottom: "1px solid var(--rule)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="PineBrook" width={40} height={40} />
          <span style={{ font: "700 18px/24px var(--font-display)", color: "var(--ink)" }}>PineBrook Status</span>
        </header>
        <section style={{ maxWidth: "60rem", margin: "0 auto", padding: "48px 5%", display: "flex", flexDirection: "column", gap: 12 }}>
          <h1 style={{ margin: 0, font: "600 clamp(30px, 6vw, 48px)/1.25 var(--font-display)", color: "var(--ink)" }}>
            {lead} <span style={{ color: "var(--accent-text)" }}>{accent}</span>
          </h1>
          <p style={{ margin: 0, display: "flex", alignItems: "center", gap: 12, font: "var(--text-lead)", color: "var(--text-muted)" }}>
            <span
              aria-hidden="true"
              style={{ width: 10, height: 10, flexShrink: 0, borderRadius: "var(--radius-full)", background: overall }}
            />
            {lastCheck ? `Updated ${stamp(lastCheck)}` : "No checks have run yet"}
          </p>
        </section>
      </div>

      <main data-theme="light" style={{ flexGrow: 1, background: "var(--surface)", color: "var(--text)", padding: "48px 5% 64px" }}>
        <div style={{ maxWidth: "60rem", margin: "0 auto", display: "flex", flexDirection: "column", gap: 24 }}>
          {open.map((incident) => (
            <section key={incident.id} style={cardSelected}>
              <div style={cardHead}>
                <h2 style={h2}>{incidentTitle(incident)}</h2>
                <Status tone={incident.severity === "down" ? "bad" : "warn"}>{incident.severity === "down" ? "Down" : "Degraded"}</Status>
              </div>
              <Timeline events={timeline(incident)} />
            </section>
          ))}

          <section style={card}>
            <h2 style={h2}>Services</h2>
            {services.length === 0 ? <p style={{ margin: 0, ...row, ...muted }}>No services are published here yet.</p> : null}
            {services.map(({ config, data }) => {
              const state = stateOf(config, data, true);
              const ratio = uptimeRatio([data]);
              const uptime = ratio === null ? "n/a" : percent(ratio);
              return (
                <div key={config.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px 16px", ...row }}>
                  <span style={{ flex: "1 1 160px", minWidth: 0, font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                    {config.name}
                  </span>
                  <div style={{ flex: "2 1 220px", minWidth: 0 }}>
                    <UptimeBars
                      bars={bars(data)}
                      label={`${config.name}, ${ratio === null ? "no checks yet" : `${uptime} uptime over 30 days`}`}
                    />
                  </div>
                  <span style={{ ...mono, width: 64 }}>{uptime}</span>
                  <span style={{ width: 110, textAlign: "right" }}>
                    <Status tone={state.tone}>{state.text}</Status>
                  </span>
                </div>
              );
            })}
            <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>Last 30 days</span>
          </section>

          <section style={card}>
            <h2 style={h2}>Past incidents</h2>
            {past.length === 0 ? <p style={{ margin: 0, ...row, ...muted }}>No incidents recorded.</p> : null}
            {past.map((incident) => (
              <div
                key={incident.id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "8px 16px",
                  ...row,
                }}
              >
                <span style={{ flex: "1 1 280px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{incident.name}</span>
                  <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>{resolvedSummary(incident)}</span>
                </span>
                <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{dateOnly(incident.startedAt)}</span>
              </div>
            ))}
          </section>
        </div>
      </main>
    </div>
  );
}
