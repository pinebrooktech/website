import Link from "next/link";
import { Button } from "@/components/Button";
import { BAND, Disclaimer, scoreColour, when } from "@/components/dpdpa";
import { FormProgress } from "@/components/FormProgress";
import { FullAccess } from "@/components/FullAccess";
import { Connect } from "@/components/HelpRequest";
import { Denied, Flash, Page } from "@/components/Page";
import { StatusDot, card, cardHead, h2, kicker, muted, row, strong } from "@/components/parts";
import { Refresh } from "@/components/Refresh";
import { dpdpaViewer, ownsCheck } from "@/lib/dpdpa/access";
import { ANSWERS, SECTORS, SIZES, areaScore, areasFor, bandsOf, overallScore, previewSummary, questionKey, readinessLevel, type Level } from "@/lib/dpdpa/readiness";
import { isRunning, listRuns, runByJob, syncRuns, type Run } from "@/lib/dpdpa/runs";
import { queryFor } from "@/lib/queries";
import { ACCESS_LINK, checkLink } from "@/lib/queries-links";
import { READINESS_AREAS } from "@/lib/services/catalogue";
import { pageAccess } from "@/lib/session";
import { startReadinessCheck } from "./actions";

export const metadata = { title: "DPDP readiness" };
export const dynamic = "force-dynamic";

type Search = { error?: string; saved?: string; check?: string; new?: string };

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

function Form() {
  return (
    <form action={startReadinessCheck} className="dp-form" style={{ ...card, gap: 20 }} aria-labelledby="form-title">
      <h2 id="form-title" style={h2}>
        Readiness form
      </h2>
      <FormProgress />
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
        <Button type="submit">See My Result</Button>
      </div>
    </form>
  );
}

const ANSWER_LABEL = Object.fromEntries(ANSWERS.map((answer) => [answer.value, answer.label]));

/**
 * One check's result, in the detail the role gets. Guest: each area's state, and the way to full access.
 * Client: the score and what to fix, and Connect to ask PineBrook for help. The team: the full audit, every answer with its points.
 */
async function Preview({ run, email, level }: { run: Run; email: string; level: Level }) {
  const running = isRunning(run);
  const failed = run.status === "failed" || run.status === "cancelled";
  const bands = bandsOf(run);
  const areas = areasFor(run.answers);
  const score = running || failed ? null : overallScore(run);
  const [help, access] = await Promise.all([
    level === "full" ? queryFor(checkLink(run.jobId), email) : Promise.resolve(null),
    level === "partial" ? queryFor(ACCESS_LINK, email) : Promise.resolve(null),
  ]);
  return (
    <>
      <section style={card} aria-labelledby="preview-title" data-preview={run.jobId} data-level={level}>
        {running ? <Refresh /> : null}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span style={kicker}>{run.url}</span>
          <h2 id="preview-title" style={h2}>
            {running ? "Checking" : failed ? "The check did not finish" : level === "partial" ? `Preview: ${previewSummary(run)}` : previewSummary(run)}
          </h2>
          {level !== "partial" && score !== null ? (
            <div className="score-big" data-score>
              <strong style={{ color: scoreColour(score) }}>{score}</strong>
              <span>/ 100</span>
            </div>
          ) : null}
        </div>
        {areas.map((area) => {
          const band = BAND[bands[area.key]];
          const points = areaScore(area, run.answers);
          const open = bands[area.key] === "work" || bands[area.key] === "mostly" || bands[area.key] === "ask";
          return (
            <div key={area.key} data-area={area.key} style={{ display: "flex", flexDirection: "column", gap: 4, ...row }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "8px 16px" }}>
                <span style={{ flex: "1 1 220px", ...strong }}>{area.name}</span>
                <span style={{ flex: "0 0 170px" }}>{running ? <StatusDot color="var(--primary)">Checking</StatusDot> : <StatusDot color={band.colour}>{band.name}</StatusDot>}</span>
              </div>
              {!running && level !== "partial" && open ? <span data-fix style={muted}>{area.fix}</span> : null}
              {!running && level === "audit" && points ? (
                <details className="audit" data-audit={area.key}>
                  <summary>
                    {points.points} of {points.max} points · {area.weight}% of the score
                  </summary>
                  <dl>
                    {area.questions.map((question, index) => (
                      <div key={question} style={{ display: "contents" }}>
                        <dt>{question}</dt>
                        <dd>{ANSWER_LABEL[run.answers[questionKey(area, index)]] ?? "Not answered"}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              ) : null}
            </div>
          );
        })}
        <div style={{ ...row }}>
          <Link href="/readiness?new=1" className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
            New Check
          </Link>
        </div>
      </section>
      {run.status === "complete" && level === "partial" ? (
        <FullAccess query={access} from={`/readiness?${new URLSearchParams({ check: run.jobId })}`} teaser={["Your score out of 100", "What to fix, area by area", "Every answer reviewed"]} />
      ) : null}
      {run.status === "complete" && level === "full" ? <Connect id={run.jobId} query={help} /> : null}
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
  const level = readinessLevel(viewer.role);

  return (
    <Page title="DPDP" accent="readiness." lead="Answer for how things stand today.">
      <Flash error={search.error} saved={search.saved} />
      {chosen && !search.new ? <Preview run={chosen} email={viewer.email} level={level} /> : <Form />}
      {/* A list of one, under that one check, only repeats it. */}
      {runs.length > 1 || (runs.length === 1 && (search.new || !chosen)) ? (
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
