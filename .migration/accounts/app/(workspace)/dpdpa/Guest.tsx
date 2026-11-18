import Link from "next/link";
import { Button } from "@/components/Button";
import { BAND, Disclaimer, when } from "@/components/dpdpa";
import { Flash, Page } from "@/components/Page";
import { StatusDot, card, cardHead, h2, row } from "@/components/parts";
import { Refresh } from "@/components/Refresh";
import { GUEST_DAILY_LIMIT, owns, type DpdpaViewer } from "@/lib/dpdpa/access";
import { QUESTIONS, bandsOf } from "@/lib/dpdpa/readiness";
import { isRunning, listRuns, runByJob, syncRuns, type Run } from "@/lib/dpdpa/runs";
import { AREAS } from "@/lib/dpdpa/types";
import { startReadinessCheck } from "./actions";
import type { DpdpaSearch } from "./page";
import { Notes, kicker, muted, strong } from "./parts";

const SECTORS = ["Retail and e-commerce", "Healthcare", "Education", "Financial services", "Software and technology", "Other"];
const ACCESS_MAIL = "mailto:it@pinebrooktechnologies.com?subject=DPDP%20readiness%20access";

function Lock() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}


function Form({ limitReached }: { limitReached: boolean }) {
  return (
    <div className="dp-cols">
      <form action={startReadinessCheck} className="dp-main" style={{ ...card, gap: 20 }} aria-labelledby="form-title">
        <h2 id="form-title" style={h2}>
          Readiness form
        </h2>
        <div className="form-grid">
          <label className="form-field">
            Website address
            <input name="url" type="text" required inputMode="url" placeholder="https://www.example.com" className="input" style={{ minHeight: 44, fontFamily: "var(--font-mono)" }} />
          </label>
          <label className="form-field">
            Organisation
            <input name="organisation" type="text" maxLength={120} className="input" style={{ minHeight: 44 }} />
          </label>
          <label className="form-field">
            Sector
            <select name="sector" className="input" style={{ minHeight: 44 }} defaultValue={SECTORS[0]}>
              {SECTORS.map((sector) => (
                <option key={sector}>{sector}</option>
              ))}
            </select>
          </label>
        </div>
        {QUESTIONS.map((question) => (
          <fieldset key={question.key} className="question">
            <legend>
              {question.text}
              <small>{question.help}</small>
            </legend>
            <div className="seg">
              {[
                ["yes", "Yes"],
                ["no", "No"],
                ["unsure", "Not sure"],
              ].map(([value, text]) => (
                <label key={value}>
                  <input type="radio" name={question.key} value={value} required />
                  <span>{text}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <label style={{ display: "flex", alignItems: "flex-start", gap: 12, minHeight: 44, ...row, font: "500 14px/20px var(--font-sans)", color: "var(--ink)", cursor: "pointer" }}>
          <input type="checkbox" name="attest" required style={{ width: 20, height: 20, margin: 0, flexShrink: 0, accentColor: "var(--primary)" }} />
          <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            I&apos;m authorised to assess this website
            <span style={muted}>Only check sites you own or have permission to test.</span>
          </span>
        </label>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
          <Button type="submit" disabled={limitReached}>
            See My Preview
          </Button>
          <span style={{ flex: "1 1 240px", ...muted }}>
            {limitReached
              ? `You have run ${GUEST_DAILY_LIMIT} checks today, the daily limit. Try again tomorrow.`
              : "The check opens your site and takes a few minutes."}
          </span>
        </div>
      </form>
      <div className="dp-side">
        <Notes
          id="guest-gets"
          title="What a guest gets"
          selected
          lines={[
            "A preview: how each of the seven areas looks, from “In place” to “Needs work”.",
            "Not included: the report, which controls failed, the evidence, and what to fix first.",
            <>
              For the full report, email <a href={ACCESS_MAIL}>it@pinebrooktechnologies.com</a> from this address and ask for access.
            </>,
          ]}
        />
      </div>
    </div>
  );
}

function Preview({ run }: { run: Run }) {
  const running = isRunning(run);
  const failed = run.status === "failed" || run.status === "cancelled";
  const bands = bandsOf(run);
  const work = AREAS.filter((area) => bands[area.key] === "work").length;
  return (
    <div className="dp-cols">
      <section className="dp-main" style={card} aria-labelledby="preview-title" data-preview={run.jobId}>
        {running ? <Refresh /> : null}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={kicker}>{run.url}</span>
          <h2 id="preview-title" style={h2}>
            {running ? "Checking your website" : failed ? "The check did not finish" : `Preview: ${work} of ${AREAS.length} areas need work`}
          </h2>
          {running ? <span style={muted}>Three visits, then the privacy notice. This page updates by itself.</span> : null}
          {failed ? (
            <span style={muted}>
              {run.failure === "url_rejected" ? "The scanner could not use that address." : "The site could not be checked just now."} Check the address and try again.
            </span>
          ) : null}
          {run.jobId.startsWith("answers-") ? <span style={muted}>The scanner was not connected, so this preview rests on your answers.</span> : null}
        </div>
        {AREAS.map((area) => {
          const band = BAND[bands[area.key]];
          const checks = run.areas?.[area.key]?.checks || area.checks;
          return (
            <div key={area.key} data-area={area.key} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", ...row }}>
              <span style={{ flex: "1 1 220px", display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={strong}>{area.name}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, ...muted }}>
                  <Lock />
                  {checks} {checks === 1 ? "check" : "checks"} · details in the full report
                </span>
              </span>
              <span style={{ flex: "0 0 170px" }}>
                {running ? <StatusDot color="var(--primary)">Checking</StatusDot> : <StatusDot color={band.colour}>{band.name}</StatusDot>}
              </span>
            </div>
          );
        })}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16, ...row }}>
          <Link href="/dpdpa?new=1" className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
            Check Another Site
          </Link>
        </div>
      </section>
      <div className="dp-side">
        <section style={{ ...card, border: "1.5px solid var(--primary)" }} aria-labelledby="for-clients">
          <h2 id="for-clients" style={h2}>
            The full report is for clients
          </h2>
          <span style={muted}>It names each of the 25 controls, shows what the scan found on your site, and lists what to fix first.</span>
          <a href={ACCESS_MAIL} className="pb-btn pb-btn--primary pb-btn--md" style={{ alignSelf: "flex-start", textDecoration: "none" }}>
            Ask for Access
          </a>
          <span style={muted}>Send it from the address you signed in with. An admin will set you up as a client.</span>
        </section>
      </div>
    </div>
  );
}

export async function GuestReadiness({ viewer, search }: { viewer: DpdpaViewer; search: DpdpaSearch }) {
  const runs = await listRuns({ kind: "preview", email: viewer.email, limit: 10 });
  const asked = search.check ? (runs.find((run) => run.jobId === search.check) ?? (await runByJob(search.check))) : null;
  const chosen = owns(viewer, asked) ? asked : search.new ? null : (runs[0] ?? null);
  await syncRuns(viewer.caller, chosen && !runs.includes(chosen) ? [chosen, ...runs] : runs);
  const today = runs.filter((run) => run.createdAt.toDateString() === new Date().toDateString() && run.status !== "failed").length;

  return (
    <Page
      title="Check your DPDP"
      accent="readiness."
      lead="Tell us about your website and we will check its public pages against India's DPDP Act, 2023 and Rules, 2025. As a guest you get a preview by area. The full report, with findings and fixes, is for PineBrook clients."
    >
      <Flash error={search.error} saved={search.saved} />
      {chosen && !search.new ? <Preview run={chosen} /> : <Form limitReached={today >= GUEST_DAILY_LIMIT} />}
      {runs.length ? (
        <section style={card} aria-labelledby="your-checks">
          <div style={cardHead}>
            <h2 id="your-checks" style={h2}>
              Your checks
            </h2>
          </div>
          {runs.map((run) => {
            const work = AREAS.filter((area) => bandsOf(run)[area.key] === "work").length;
            return (
              <Link
                key={run.jobId}
                href={`/dpdpa?${new URLSearchParams({ check: run.jobId })}`}
                aria-current={chosen?.jobId === run.jobId && !search.new ? "true" : undefined}
                style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 16px", minHeight: 44, textDecoration: "none", ...row }}
              >
                <span style={{ ...strong, fontFamily: "var(--font-mono)", overflowWrap: "anywhere" }}>{run.site}</span>
                <span style={muted}>
                  {when(run.createdAt)} · {isRunning(run) ? "Checking" : run.status === "complete" ? `${work} of ${AREAS.length} areas need work` : "Did not finish"}
                </span>
              </Link>
            );
          })}
        </section>
      ) : null}
      <Disclaimer preview />
    </Page>
  );
}
