import { Button, Card, Input, Select, Textarea } from "@/components/ui";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { Denied, Flash, Page } from "@/components/app/Page";
import { StatusDot, cardHead, h2, label, muted, row, strong, type Tone } from "@/components/app/parts";
import { AREAS, CHECKS, SCOPE, type Check } from "@/lib/dpdpa/assessment-checks";
import {
  PRIORITY_WINDOW,
  PROGRESS,
  STATUSES,
  applies,
  percentOf,
  progressOf,
  ratingOf,
  scoreAssessment,
  statusLabel,
  type Answer,
  type Priority,
  type Status,
} from "@/lib/dpdpa/assessment-score";
import { getAssessment, readAnswers } from "@/lib/dpdpa/assessments";
import { RULES_FROM_TEXT, daysLeft } from "@/lib/dpdpa/report";
import { appPath } from "@/lib/paths";
import { record } from "@/lib/audit";
import { actorOf, allows, pageAccess } from "@/lib/session";
import { editDetails, removeAssessment, saveActionPlan, saveArea, shareAssessment } from "../actions";
import { DetailFields, RatingDot, dateText } from "../parts";

export const metadata = { title: "Assessment" };
export const dynamic = "force-dynamic";

const STATUS_TONE: Record<Status, Tone> = {
  met: "ok",
  partly: "warn",
  not_met: "bad",
  na: "neutral",
};
const PRIORITY_TONE: Record<Priority, Tone> = {
  High: "bad",
  Medium: "warn",
  Low: "neutral",
};

function StatusOf({ status }: { status: Status | null }) {
  return status ? <StatusDot tone={STATUS_TONE[status]}>{statusLabel(status)}</StatusDot> : <StatusDot tone="neutral">Not answered</StatusDot>;
}

function Facts({ check }: { check: Check }) {
  return (
    <p style={{ margin: 0, ...muted }}>
      <span style={label}>How</span> {check.how} · <span style={label}>Proof</span> {check.proof} · <span style={label}>Law</span> {check.law} · <span style={label}>Weight</span>{" "}
      {check.weight}
    </p>
  );
}

function CheckHead({ check }: { check: Check }) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "4px 12px",
        alignItems: "baseline",
      }}
    >
      <span
        style={{
          font: "400 13px/20px var(--font-mono)",
          color: "var(--text-muted)",
        }}
      >
        {check.id}
      </span>
      <span style={strong}>{check.check}</span>
    </div>
  );
}

function EditCheck({ check, answer }: { check: Check; answer: Answer | undefined }) {
  return (
    <div style={{ ...row, display: "flex", flexDirection: "column", gap: 8 }} data-check={check.id}>
      <CheckHead check={check} />
      <Facts check={check} />
      <div className="form-grid">
        <Select id={`status-${check.id}`} label={`Status for ${check.id}`} name={`status.${check.id}`} defaultValue={answer?.status ?? ""}>
          <option value="">Not answered</option>
          {STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </Select>
        <Input
          id={`proof-${check.id}`}
          label={`Where is the proof for ${check.id}?`}
          name={`proof.${check.id}`}
          maxLength={300}
          defaultValue={answer?.proof ?? ""}
          autoComplete="off"
        />
        <Textarea
          id={`notes-${check.id}`}
          label={`Notes for ${check.id}`}
          fieldClassName="span-all"
          name={`notes.${check.id}`}
          rows={2}
          maxLength={1000}
          defaultValue={answer?.notes ?? ""}
        />
      </div>
    </div>
  );
}

function ReadCheck({ check, answer }: { check: Check; answer: Answer | undefined }) {
  return (
    <div style={{ ...row, display: "flex", flexDirection: "column", gap: 6 }} data-check={check.id}>
      <CheckHead check={check} />
      <StatusOf status={answer?.status ?? null} />
      {answer?.notes ? <p style={{ margin: 0, ...muted, whiteSpace: "pre-wrap" }}>{answer.notes}</p> : null}
      <p style={{ margin: 0, ...muted }}>
        <span style={label}>Law</span> {check.law}
      </p>
    </div>
  );
}

export default async function AssessmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string; area?: string }>;
}) {
  const [{ id }, { saved, error, area: openArea }] = await Promise.all([params, searchParams]);
  const path = appPath(`/assessments/${id}`);
  const { user, allowed } = await pageAccess("assessments.view", path);
  if (!allowed) return <Denied title="Assessments" />;
  const team = allows(user, "assessments.edit");
  const assessment = await getAssessment(id);
  if (!assessment || (!team && (!assessment.sharedAt || assessment.organisationId !== user!.organisationId))) {
    await record(actorOf(user), "access.denied", path, { kind: "page", permission: "assessments.view" });
    return <Page title="DPDPA" accent="assessment." lead="There is no assessment with that id." />;
  }
  const answers = await readAnswers(assessment.id);
  const { overall, areas, gaps } = scoreAssessment(assessment.scope, answers);
  const percent = percentOf(overall);
  const canDelete = allows(user, "delete");
  const plan = (
    <div className="table-wrap">
      <table className="table table--stack">
        <thead>
          <tr>
            <th>Check</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Recommended fix</th>
            <th>Owner</th>
            <th>Due</th>
            <th>Progress</th>
          </tr>
        </thead>
        <tbody>
          {gaps.map(({ check, status, priority, answer }) => (
            <tr key={check.id} data-gap={check.id}>
              <td data-label="Check">
                <span
                  style={{
                    font: "400 13px/20px var(--font-mono)",
                    color: "var(--text-muted)",
                  }}
                >
                  {check.id}
                </span>{" "}
                {check.check}
              </td>
              <td data-label="Status">
                <StatusOf status={status} />
              </td>
              <td data-label="Priority">
                <StatusDot tone={PRIORITY_TONE[priority]}>{priority}</StatusDot>
                <div style={muted}>{PRIORITY_WINDOW[priority]}</div>
              </td>
              <td data-label="Recommended fix">
                {check.fix}
                <div style={muted}>{check.law}</div>
              </td>
              {team ? (
                <>
                  <td data-label="Owner">
                    <Input
                      id={`owner-${check.id}`}
                      aria-label={`Owner for ${check.id}`}
                      style={{ minWidth: 140 }}
                      name={`owner.${check.id}`}
                      maxLength={120}
                      defaultValue={answer.owner}
                      autoComplete="off"
                    />
                  </td>
                  <td data-label="Due">
                    <Input id={`due-${check.id}`} aria-label={`Due date for ${check.id}`} name={`due.${check.id}`} type="date" defaultValue={answer.due ?? ""} />
                  </td>
                  <td data-label="Progress">
                    <Select
                      id={`progress-${check.id}`}
                      aria-label={`Progress for ${check.id}`}
                      style={{ minWidth: 140 }}
                      name={`progress.${check.id}`}
                      defaultValue={answer.progress}
                    >
                      {PROGRESS.map((entry) => (
                        <option key={entry.value} value={entry.value}>
                          {entry.label}
                        </option>
                      ))}
                    </Select>
                  </td>
                </>
              ) : (
                <>
                  <td data-label="Owner">{answer.owner || "Not set"}</td>
                  <td data-label="Due">{dateText(answer.due)}</td>
                  <td data-label="Progress">{PROGRESS.find((entry) => entry.value === answer.progress)!.label}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  const offScope = (check: Check) => SCOPE.find((entry) => entry.key === check.when)?.question;

  return (
    <Page
      title={assessment.organisationName}
      accent="assessment."
      actions={
        <>
          <Button href={appPath("/assessments")} variant="secondary">
            All Assessments
          </Button>
          {team ? (
            <form action={shareAssessment}>
              <input type="hidden" name="id" value={assessment.id} />
              <input type="hidden" name="share" value={assessment.sharedAt ? "no" : "yes"} />
              <Button type="submit">{assessment.sharedAt ? "Stop Sharing" : `Share with ${assessment.organisationName}`}</Button>
            </form>
          ) : null}
        </>
      }
      lead={
        <>
          Assessor {assessment.assessor} · Started {dateText(assessment.startedOn)} · Report due {dateText(assessment.dueOn)} · {daysLeft("Asia/Kolkata")} days until the main DPDPA
          duties apply on {RULES_FROM_TEXT}.{team ? (assessment.sharedAt ? " Shared with the client." : " Not shared with the client yet.") : ""}
        </>
      }
    >
      <Flash saved={saved} error={error} />

      <Card as="section" className="stack" aria-labelledby="score">
        <div style={cardHead}>
          <h2 id="score" style={h2}>
            Overall score
          </h2>
          <RatingDot rating={percent === null ? null : ratingOf(percent)} />
        </div>
        <p
          style={{
            margin: 0,
            font: "700 40px/48px var(--font-sans)",
            color: "var(--ink)",
          }}
          data-score
        >
          {percent === null ? "No score yet" : `${percent}%`}
        </p>
        <dl
          style={{
            margin: 0,
            display: "flex",
            flexWrap: "wrap",
            gap: "8px 32px",
          }}
          data-counts
        >
          {[
            ["Checks that apply", overall.apply],
            ["Met", overall.met],
            ["Partly met", overall.partly],
            ["Not met", overall.notMet],
            ["Answered", `${progressOf(overall)}%`],
            ["High-priority gaps", overall.high],
          ].map(([name, value]) => (
            <div key={name} style={{ display: "flex", flexDirection: "column" }}>
              <dt style={label}>{name}</dt>
              <dd style={{ margin: 0, ...strong }}>{value}</dd>
            </div>
          ))}
        </dl>
        <p style={{ margin: 0, ...muted }}>
          Met scores 2 points, Partly met 1 and Not met 0, times the check&apos;s weight. Not applicable and unanswered checks are left out. Under 40% is Red, 40% to 69% Amber, 70%
          and above Green. A planning tool, not legal advice or certification.
        </p>
      </Card>

      <Card as="section" className="stack" aria-labelledby="areas">
        <h2 id="areas" style={h2}>
          Score by area
        </h2>
        <div className="table-wrap">
          <table className="table table--stack">
            <thead>
              <tr>
                <th>Area</th>
                <th>Score</th>
                <th>Rating</th>
                <th>Apply</th>
                <th>Answered</th>
                <th>Not met</th>
                <th>High priority</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => {
                const tally = areas.get(area.key)!;
                const areaPercent = percentOf(tally);
                return (
                  <tr key={area.key} data-area={area.key}>
                    <td data-label="Area">
                      <a href={`#area-${area.key}`}>{area.name}</a>
                    </td>
                    <td data-label="Score">{areaPercent === null ? "-" : `${areaPercent}%`}</td>
                    <td data-label="Rating">
                      {tally.apply === 0 ? <StatusDot tone="neutral">Not applicable</StatusDot> : <RatingDot rating={areaPercent === null ? null : ratingOf(areaPercent)} />}
                    </td>
                    <td data-label="Apply">{tally.apply}</td>
                    <td data-label="Answered">{tally.answered}</td>
                    <td data-label="Not met">{tally.notMet}</td>
                    <td data-label="High priority">{tally.high}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card as="section" className="stack" aria-labelledby="plan-title" id="plan">
        <h2 id="plan-title" style={h2}>
          Action plan
        </h2>
        <p style={{ margin: 0, ...muted }}>
          {gaps.length === 0
            ? "No gaps found so far."
            : `${gaps.length} ${gaps.length === 1 ? "gap" : "gaps"}, highest priority first. High priority is fixed in days 1 to 30, Medium in days 31 to 60, Low in days 61 to 90.`}
        </p>
        {gaps.length > 0 && team ? (
          <form action={saveActionPlan} className="stack">
            <input type="hidden" name="id" value={assessment.id} />
            {plan}
            <div className="inline-form">
              <Button type="submit">Save the Action Plan</Button>
            </div>
          </form>
        ) : gaps.length > 0 ? (
          plan
        ) : null}
      </Card>

      <Card as="section" className="stack" aria-labelledby="scope">
        <h2 id="scope" style={h2}>
          Scope
        </h2>
        <ul style={{ margin: 0, paddingLeft: 18, ...muted }}>
          {SCOPE.map(({ key, question }) => (
            <li key={key}>
              {question} <strong style={{ color: "var(--ink)" }}>{assessment.scope[key] ? "Yes" : "No"}</strong>
            </li>
          ))}
        </ul>
        {team ? (
          <details>
            <summary className="link-action" style={{ cursor: "pointer", color: "var(--link)" }}>
              Edit details and scope
            </summary>
            <form action={editDetails} className="form-grid" style={{ marginTop: 12 }}>
              <input type="hidden" name="id" value={assessment.id} />
              <DetailFields assessor={assessment.assessor} startedOn={assessment.startedOn} dueOn={assessment.dueOn} scope={assessment.scope} />
              <div className="inline-form span-all">
                <Button type="submit">Save Details</Button>
              </div>
            </form>
          </details>
        ) : null}
      </Card>

      <section className="stack" aria-labelledby="checklist">
        <h2 id="checklist" style={h2}>
          Checklist
        </h2>
        {team ? (
          <p style={{ margin: 0, ...muted }}>Every Met or Partly met needs proof. Record where it is kept, such as a folder path, and never paste personal data or records here.</p>
        ) : null}
        {AREAS.map((area) => {
          const checks = CHECKS.filter((check) => check.area === area.key);
          const live = checks.filter((check) => applies(check, assessment.scope));
          const tally = areas.get(area.key)!;
          const areaPercent = percentOf(tally);
          return (
            <Card key={area.key} as="details" id={`area-${area.key}`} open={openArea === area.key || undefined} className="stack">
              <summary style={{ cursor: "pointer", ...cardHead }}>
                <span style={h2}>{area.name}</span>
                <span style={muted}>
                  {live.length === 0 ? "Does not apply" : `${tally.answered} of ${tally.apply} answered${areaPercent === null ? "" : ` · ${areaPercent}%`}`}
                </span>
              </summary>
              {team && live.length ? (
                <form action={saveArea} className="stack">
                  <input type="hidden" name="id" value={assessment.id} />
                  <input type="hidden" name="area" value={area.key} />
                  {live.map((check) => (
                    <EditCheck key={check.id} check={check} answer={answers.get(check.id)} />
                  ))}
                  <div className="inline-form">
                    <Button type="submit">Save {area.name}</Button>
                  </div>
                </form>
              ) : (
                live.map((check) => <ReadCheck key={check.id} check={check} answer={answers.get(check.id)} />)
              )}
              {checks
                .filter((check) => !live.includes(check))
                .map((check) => (
                  <div key={check.id} style={{ ...row, opacity: 0.6 }} data-check={check.id}>
                    <CheckHead check={check} />
                    <p style={{ margin: 0, ...muted }}>Does not apply. Scope: {offScope(check)} No.</p>
                  </div>
                ))}
            </Card>
          );
        })}
      </section>

      {canDelete ? (
        <form action={removeAssessment} className="inline-form">
          <input type="hidden" name="id" value={assessment.id} />
          <ConfirmButton message={`Delete the assessment for ${assessment.organisationName} for good? This cannot be undone.`}>Delete this assessment</ConfirmButton>
        </form>
      ) : null}
    </Page>
  );
}
