import Link from "next/link";
import { Button, Card, Select } from "@/components/ui";
import { Denied, Flash, Page } from "@/components/app/Page";
import { h2, label, muted, row } from "@/components/app/parts";
import { allows, pageAccess } from "@/lib/session";
import { listAssessments, readAnswersFor } from "@/lib/dpdpa/assessments";
import { percentOf, progressOf, ratingOf, scoreAssessment } from "@/lib/dpdpa/assessment-score";
import { listOrganisations } from "@/lib/iam";
import { appPath } from "@/lib/paths";
import { DetailFields, RatingDot, dateText } from "./parts";
import { startAssessment } from "./actions";

export const metadata = { title: "Assessments" };
export const dynamic = "force-dynamic";

export default async function AssessmentsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { user, allowed } = await pageAccess("assessments.view", appPath("/assessments"));
  if (!allowed) return <Denied title="Assessments" />;
  const team = allows(user, "assessments.edit");
  if (!team && !user!.organisationId)
    return (
      <Page title="DPDPA" accent="assessments." lead="Assessments PineBrook runs for your organisation appear here once they are shared with you.">
        <Card as="section">
          <p style={{ margin: 0, ...muted }}>Your account is not linked to an organisation yet.</p>
        </Card>
      </Page>
    );
  const [{ saved, error }, assessments, organisations] = await Promise.all([
    searchParams,
    listAssessments(team ? {} : { organisationId: user!.organisationId!, sharedOnly: true }),
    team ? listOrganisations() : Promise.resolve([]),
  ]);
  const answers = await readAnswersFor(assessments.map((assessment) => assessment.id));
  const scored = assessments.map((assessment) => ({
    assessment,
    ...scoreAssessment(assessment.scope, answers.get(assessment.id) ?? new Map()),
  }));
  const active = organisations.filter((organisation) => !organisation.archivedAt);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <Page
      title="DPDPA"
      accent="assessments."
      actions={team ? <Button href="#start">Start an Assessment</Button> : null}
      lead={
        team
          ? "A full DPDPA assessment for a client organisation: scope, a checklist with proof, a score by area and a 30, 60 and 90 day action plan. Clients see it once you share it."
          : "Assessments PineBrook ran for your organisation, with the score by area and the plan to close each gap."
      }
    >
      <Flash saved={saved} error={error} />

      <Card as="section" className="stack" aria-labelledby="list">
        <h2 id="list" style={h2}>
          {scored.length} {scored.length === 1 ? "assessment" : "assessments"}
        </h2>
        {scored.length === 0 ? <p style={{ margin: 0, ...row, ...muted }}>{team ? "None yet. Start the first one below." : "None has been shared with you yet."}</p> : null}
        {scored.map(({ assessment, overall, gaps }) => {
          const percent = percentOf(overall);
          return (
            <article
              key={assessment.id}
              style={{
                ...row,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
              aria-label={`${assessment.organisationName} assessment`}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "4px 16px",
                }}
              >
                <Link
                  href={appPath(`/assessments/${assessment.id}`)}
                  style={{
                    font: "700 16px/24px var(--font-sans)",
                    color: "var(--link)",
                  }}
                >
                  {assessment.organisationName}
                </Link>
                <RatingDot rating={percent === null ? null : ratingOf(percent)} />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px" }}>
                <span style={muted}>
                  <span style={label}>Score</span> {percent === null ? "None yet" : `${percent}%`}
                </span>
                <span style={muted}>
                  <span style={label}>Answered</span> {progressOf(overall)}%
                </span>
                <span style={muted}>
                  <span style={label}>Gaps</span> {gaps.length}
                </span>
                <span style={muted}>
                  <span style={label}>Started</span> {dateText(assessment.startedOn)}
                </span>
                {team ? (
                  <span style={muted}>
                    <span style={label}>Client</span> {assessment.sharedAt ? "Shared" : "Not shared"}
                  </span>
                ) : null}
              </div>
            </article>
          );
        })}
      </Card>

      {team ? (
        <Card as="section" className="stack" aria-labelledby="start-title" id="start">
          <h2 id="start-title" style={h2}>
            Start an assessment
          </h2>
          {active.length === 0 ? (
            <p style={{ margin: 0, ...muted }}>
              Add the client on <Link href={appPath("/organisations")}>Organisations</Link> first.
            </p>
          ) : (
            <form action={startAssessment} className="form-grid">
              <Select id="assessment-organisation" label="Organisation" name="organisation" required defaultValue="">
                <option value="" disabled>
                  Choose
                </option>
                {active.map((organisation) => (
                  <option key={organisation.id} value={organisation.id}>
                    {organisation.name}
                  </option>
                ))}
              </Select>
              <DetailFields assessor={user!.name} startedOn={today} dueOn={null} scope={null} />
              <div className="inline-form span-all">
                <Button type="submit">Start the Assessment</Button>
              </div>
            </form>
          )}
        </Card>
      ) : null}
    </Page>
  );
}
