import Link from "next/link";
import { Button } from "@/components/Button";
import { BAND, Disclaimer, when } from "@/components/dpdpa";
import { Flash, Page } from "@/components/Page";
import { StatusDot, card, cardHead, h2, row } from "@/components/parts";
import { Refresh } from "@/components/Refresh";
import { GUEST_DAILY_LIMIT, owns, type DpdpaViewer } from "@/lib/dpdpa/access";
import { ANSWERS, SECTORS, SIZES, areasFor, bandsOf, previewSummary, questionKey, scannedChecks } from "@/lib/dpdpa/readiness";
import { isRunning, listRuns, runByJob, syncRuns, type Run } from "@/lib/dpdpa/runs";
import { READINESS_AREAS } from "@/lib/services/catalogue";
import { HelpRequest } from "@/components/HelpRequest";
import { queryFor } from "@/lib/queries";
import { checkLink } from "@/lib/queries-links";
import { startReadinessCheck } from "./actions";
import type { DpdpaSearch } from "./page";
import { Notes, kicker, muted, strong } from "./parts";


function Lock() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}


/** One question, answered with a row of buttons that are really radios. */
function Choice({ name, text, help, options, required = true }: { name: string; text: string; help?: string; options: string[][]; required?: boolean }) {
  return (
    <fieldset className="question">
      <legend>
        {text}
        {help ? <small>{help}</small> : null}
      </legend>
      <div className="seg">
        {options.map(([value, label]) => (
          <label key={value}>
            <input type="radio" name={name} value={value} required={required} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Form({ limitReached }: { limitReached: boolean }) {
  return (
    <div className="dp-cols">
      <form action={startReadinessCheck} className="dp-main dp-form" style={{ ...card, gap: 20 }} aria-labelledby="form-title">
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h2 id="form-title" style={h2}>
            Readiness form
          </h2>
          <span style={muted}>Four details about you, then ten areas of the Act. Answer each for how things stand today.</span>
        </div>
        <fieldset className="dp-group">
          <legend>
            <span className="dp-num">00</span>About you
          </legend>
          <div className="form-grid">
            <label className="form-field">
              Website address
              <input name="url" type="text" required inputMode="url" placeholder="https://www.example.com" className="input" style={{ minHeight: 44, fontFamily: "var(--font-mono)" }} />
            </label>
            <label className="form-field">
              Organisation (optional)
              <input name="organisation" type="text" maxLength={120} className="input" style={{ minHeight: 44 }} />
            </label>
            <label className="form-field">
              Sector
              <select name="sector" required className="input" style={{ minHeight: 44 }} defaultValue="">
                <option value="" disabled>
                  Choose one
                </option>
                {SECTORS.map((sector) => (
                  <option key={sector}>{sector}</option>
                ))}
              </select>
            </label>
          </div>
          <Choice name="size" text="People whose data you hold" options={SIZES.map((size) => [size.value, size.label])} />
          <Choice
            name="kids"
            text="Do you serve children (under 18)?"
            help="Yes adds the Children's data area."
            options={[
              ["no", "No"],
              ["yes", "Yes"],
            ]}
          />
        </fieldset>
        {READINESS_AREAS.map((area, index) => (
          <fieldset key={area.key} className={area.children ? "dp-group dp-kids" : "dp-group"} data-area-form={area.key}>
            <legend>
              <span className="dp-num">{String(index + 1).padStart(2, "0")}</span>
              {area.name}
              <span className="dp-weight">
                {area.weight}% of the score{area.children ? ", only if you serve children" : ""}
              </span>
            </legend>
            {area.questions.map((question, number) => (
              <Choice
                key={question}
                name={questionKey(area, number)}
                text={question}
                options={ANSWERS.map((answer) => [answer.value, answer.label])}
                required={!area.children}
              />
            ))}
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
            "A preview: how each of the ten areas looks, from “In place” to “Needs work”, from your answers and a scan of your public pages.",
            "Not included: the report, which controls failed, the evidence, and what to fix first.",
            "After the check, ask PineBrook for help or for client access in one click, and follow the answer here.",
          ]}
        />
      </div>
    </div>
  );
}

async function Preview({ run, email }: { run: Run; email: string }) {
  const running = isRunning(run);
  const failed = run.status === "failed" || run.status === "cancelled";
  const bands = bandsOf(run);
  const areas = areasFor(run.answers);
  const [help, access] = await Promise.all([queryFor(checkLink(run.jobId), email), queryFor(`access:${email}`, email)]);
  return (
    <div className="dp-cols">
      <section className="dp-main" style={card} aria-labelledby="preview-title" data-preview={run.jobId}>
        {running ? <Refresh /> : null}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={kicker}>{run.url}</span>
          <h2 id="preview-title" style={h2}>
            {running ? "Checking your website" : failed ? "The check did not finish" : `Preview: ${previewSummary(run)}`}
          </h2>
          {running ? <span style={muted}>Three visits, then the privacy notice. This page updates by itself.</span> : null}
          {!running && !failed ? <span style={muted}>Each area takes the worse of your answers and what the scan found on your public pages.</span> : null}
          {failed ? (
            <span style={muted}>
              {run.failure === "url_rejected" ? "The scanner could not use that address." : "The site could not be checked just now."} Check the address and try again.
            </span>
          ) : null}
          {run.jobId.startsWith("answers-") ? <span style={muted}>The scanner was not connected, so this preview rests on your answers.</span> : null}
        </div>
        {areas.map((area) => {
          const band = BAND[bands[area.key]];
          const checks = scannedChecks(area, run);
          return (
            <div key={area.key} data-area={area.key} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", ...row }}>
              <span style={{ flex: "1 1 220px", display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={strong}>{area.name}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, ...muted }}>
                  <Lock />
                  {area.questions.length} answers{checks ? ` · ${checks} scan ${checks === 1 ? "check" : "checks"}` : ""} · details in the full report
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
        {run.status === "complete" ? (
          <HelpRequest
            kind="check"
            id={run.jobId}
            query={help}
            title="Want help with this?"
            lead="Send this preview to PineBrook in one click. The team sees your answers and the scan, and replies here."
            button="Ask PineBrook to Help"
          />
        ) : null}
        <HelpRequest
          kind="access"
          id=""
          query={access}
          title="The full report is for clients"
          lead="It names each of the 25 controls, shows what the scan found on your site, and lists what to fix first. Ask in one click; an admin sets you up as a client."
          button="Ask for Client Access"
        />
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
      {chosen && !search.new ? <Preview run={chosen} email={viewer.email} /> : <Form limitReached={today >= GUEST_DAILY_LIMIT} />}
      {runs.length ? (
        <section style={card} aria-labelledby="your-checks">
          <div style={cardHead}>
            <h2 id="your-checks" style={h2}>
              Your checks
            </h2>
          </div>
          {runs.map((run) => {
            return (
              <Link
                key={run.jobId}
                href={`/dpdpa?${new URLSearchParams({ check: run.jobId })}`}
                aria-current={chosen?.jobId === run.jobId && !search.new ? "true" : undefined}
                style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 16px", minHeight: 44, textDecoration: "none", ...row }}
              >
                <span style={{ ...strong, fontFamily: "var(--font-mono)", overflowWrap: "anywhere" }}>{run.site}</span>
                <span style={muted}>
                  {when(run.createdAt)} · {isRunning(run) ? "Checking" : run.status === "complete" ? previewSummary(run) : "Did not finish"}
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
