import Link from "next/link";
import { Button } from "@/components/Button";
import { BAND, Disclaimer, when } from "@/components/dpdpa";
import { Connect } from "@/components/HelpRequest";
import { Denied, Flash, Page } from "@/components/Page";
import { StatusDot, card, cardHead, h2, muted, row } from "@/components/parts";
import { Refresh } from "@/components/Refresh";
import { READINESS_DAILY_LIMIT, dpdpaViewer, ownsCheck } from "@/lib/dpdpa/access";
import { ANSWERS, SECTORS, SIZES, areasFor, bandsOf, previewSummary, questionKey } from "@/lib/dpdpa/readiness";
import { isRunning, listRuns, runByJob, syncRuns, type Run } from "@/lib/dpdpa/runs";
import { queryFor } from "@/lib/queries";
import { checkLink } from "@/lib/queries-links";
import { READINESS_AREAS } from "@/lib/services/catalogue";
import { pageAccess } from "@/lib/session";
import { startReadinessCheck } from "./actions";

export const metadata = { title: "DPDP readiness" };
export const dynamic = "force-dynamic";

type Search = { error?: string; saved?: string; check?: string; new?: string };

const kicker = { font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" } as const;
const strong = { font: "600 14px/20px var(--font-sans)", color: "var(--ink)" } as const;

/** One question, answered with a row of buttons that are really radios. */
function Choice({ name, text, options, required = true }: { name: string; text: string; options: string[][]; required?: boolean }) {
  return (
    <fieldset className="question">
      <legend>{text}</legend>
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
    <form action={startReadinessCheck} className="dp-form" style={{ ...card, gap: 20 }} aria-labelledby="form-title">
      <h2 id="form-title" style={h2}>
        Readiness form
      </h2>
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
            <span className="dp-weight">{area.weight}% of the score</span>
          </legend>
          {area.questions.map((question, number) => (
            <Choice key={question} name={questionKey(area, number)} text={question} options={ANSWERS.map((answer) => [answer.value, answer.label])} required={!area.children} />
          ))}
        </fieldset>
      ))}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16 }}>
        <Button type="submit" disabled={limitReached}>
          See My Preview
        </Button>
        {limitReached ? <span style={muted}>You have run {READINESS_DAILY_LIMIT} checks today, the daily limit. Try again tomorrow.</span> : null}
      </div>
    </form>
  );
}

async function Preview({ run, email }: { run: Run; email: string }) {
  const running = isRunning(run);
  const failed = run.status === "failed" || run.status === "cancelled";
  const bands = bandsOf(run);
  const areas = areasFor(run.answers);
  const help = await queryFor(checkLink(run.jobId), email);
  return (
    <>
      <section style={card} aria-labelledby="preview-title" data-preview={run.jobId}>
        {running ? <Refresh /> : null}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={kicker}>{run.url}</span>
          <h2 id="preview-title" style={h2}>
            {running ? "Checking" : failed ? "The check did not finish" : `Preview: ${previewSummary(run)}`}
          </h2>
        </div>
        {areas.map((area) => {
          const band = BAND[bands[area.key]];
          return (
            <div key={area.key} data-area={area.key} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px", ...row }}>
              <span style={{ flex: "1 1 220px", ...strong }}>{area.name}</span>
              <span style={{ flex: "0 0 170px" }}>{running ? <StatusDot color="var(--primary)">Checking</StatusDot> : <StatusDot color={band.colour}>{band.name}</StatusDot>}</span>
            </div>
          );
        })}
        <div style={{ ...row }}>
          <Link href="/readiness?new=1" className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
            New Check
          </Link>
        </div>
      </section>
      {run.status === "complete" ? <Connect id={run.jobId} query={help} /> : null}
    </>
  );
}

/** The readiness check: a questionnaire scored by area, for guests and clients. The website scanner is a separate service. */
export default async function ReadinessPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { user, allowed } = await pageAccess("readiness", "/readiness");
  if (!allowed) return <Denied title="DPDP" accent="readiness." />;
  const search = await searchParams;
  const viewer = dpdpaViewer(user!);
  const runs = await listRuns({ kind: "preview", email: viewer.email, limit: 10 });
  const asked = search.check ? (runs.find((run) => run.jobId === search.check) ?? (await runByJob(search.check))) : null;
  const chosen = ownsCheck(viewer.email, asked) ? asked : search.new ? null : (runs[0] ?? null);
  // Checks made before readiness and the scanner were separated were scanned, and may still be finishing.
  await syncRuns(viewer.caller, chosen && !runs.includes(chosen) ? [chosen, ...runs] : runs);
  const today = runs.filter((run) => run.createdAt.toDateString() === new Date().toDateString() && run.status !== "failed").length;

  return (
    <Page title="DPDP" accent="readiness." lead="Ten areas of the DPDP Act, 2023. Answer for how things stand today.">
      <Flash error={search.error} saved={search.saved} />
      {chosen && !search.new ? <Preview run={chosen} email={viewer.email} /> : <Form limitReached={today >= READINESS_DAILY_LIMIT} />}
      {runs.length ? (
        <section style={card} aria-labelledby="your-checks">
          <div style={cardHead}>
            <h2 id="your-checks" style={h2}>
              Your checks
            </h2>
          </div>
          {runs.map((run) => (
            <Link
              key={run.jobId}
              href={`/readiness?${new URLSearchParams({ check: run.jobId })}`}
              aria-current={chosen?.jobId === run.jobId && !search.new ? "true" : undefined}
              style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "4px 16px", minHeight: 44, textDecoration: "none", ...row }}
            >
              <span style={{ ...strong, fontFamily: "var(--font-mono)", overflowWrap: "anywhere" }}>{run.site}</span>
              <span style={muted}>
                {when(run.createdAt)} · {isRunning(run) ? "Checking" : run.status === "complete" ? previewSummary(run) : "Did not finish"}
              </span>
            </Link>
          ))}
        </section>
      ) : null}
      <Disclaimer preview />
    </Page>
  );
}
