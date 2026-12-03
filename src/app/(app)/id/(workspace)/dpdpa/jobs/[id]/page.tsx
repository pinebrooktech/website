import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/app/Button";
import { when } from "@/components/app/dpdpa";
import { Denied, Flash, Page } from "@/components/app/Page";
import { card, h2, muted, row } from "@/components/app/parts";
import { Refresh } from "@/components/app/Refresh";
import { ScanProgress } from "@/components/app/ScanProgress";
import { dpdpaViewer, owns } from "@/lib/dpdpa/access";
import { ScannerError, getJob } from "@/lib/dpdpa/client";
import { runByJob, syncRuns } from "@/lib/dpdpa/runs";
import { record } from "@/lib/audit";
import { actorOf, pageAccess } from "@/lib/session";
import { cancelDpdpaScan } from "../../actions";
import { appPath } from "@/lib/paths";

export const metadata = { title: "DPDPA scan" };
export const dynamic = "force-dynamic";

const STAGES: [string, string][] = [
  ["start", "Opening the site"],
  ["S1", "Visit 1, ignoring the cookie banner"],
  ["S2", "Visit 2, accepting it"],
  ["S3", "Visit 3, rejecting it"],
  ["discovery", "Reading the privacy notice and contact pages"],
  ["analysis", "Checking the controls"],
];

/** What share of a scan each stage is, in percent. The three visits are the long part. */
const WEIGHT: Record<string, number> = { start: 5, S1: 20, S2: 20, S3: 20, discovery: 15, analysis: 20 };

const FAILURE: Record<string, string> = {
  url_rejected: "The scanner refused that address.",
  scan_error: "The scan stopped with an error.",
  timeout: "The scan took too long and was stopped.",
  cancelled: "The scan was cancelled.",
};

export default async function JobPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const path = appPath(`/dpdpa/jobs/${id}`);
  const [{ user, allowed }, { error }] = await Promise.all([pageAccess("dpdpa.scan", path), searchParams]);
  if (!allowed) return <Denied title="DPDPA" accent="scan." />;
  const viewer = dpdpaViewer(user!);
  // A client follows only scans in their own history, and gets the same answer as for a missing one otherwise.
  const run = await runByJob(id);
  if (viewer.tier !== "team" && !owns(viewer, run)) {
    await record(actorOf(user), "access.denied", path, { kind: "page", permission: "dpdpa.scan" });
    return <Page title="DPDPA" accent="scan." lead="That scan is not known to the scanner." />;
  }
  // The sync and the page both need this job. getJob is shared within the request, so the scanner is asked once,
  // and both must finish before a finished scan is opened, which needs the scan id the sync stores.
  const [synced, fetched] = await Promise.allSettled([run ? syncRuns(viewer.caller, [run]) : null, getJob(viewer.caller, id)]);
  if (synced.status === "rejected") throw synced.reason;
  let job;
  try {
    if (fetched.status === "rejected") throw fetched.reason;
    job = fetched.value;
  } catch (failure) {
    if (!(failure instanceof ScannerError)) throw failure;
    return <Page title="DPDPA" accent="scan." lead={failure.status === 404 ? "That scan is not known to the scanner." : failure.message} />;
  }
  if (job.status === "complete" && job.scan_id) redirect(appPath(`/dpdpa/scans/${encodeURIComponent(job.scan_id)}`));

  const running = job.status === "queued" || job.status === "running";
  const state = (stage: string) => {
    const events = job.events.filter((event) => event.stage === stage);
    if (events.some((event) => event.state === "error")) return "Failed";
    if (events.some((event) => event.state === "done" || event.state === "warning")) return "Done";
    if (events.length) return "Working";
    return "Waiting";
  };

  // Progress from the stages: a finished one counts in full, the one running as half. The bar may creep on
  // to the end of the running stage, never beyond it, until the scanner reports the next step.
  let target = 0;
  let ceiling = 0;
  for (const [stage] of STAGES) {
    const weight = WEIGHT[stage];
    const now = state(stage);
    if (now === "Done") target += weight;
    else if (now === "Working") target += weight / 2;
    if (now === "Done" || now === "Working") ceiling += weight;
    if (now === "Working") ceiling -= 1;
  }
  const bar = job.status === "complete" ? "done" : job.status === "queued" ? "queued" : job.status === "running" ? "running" : "failed";

  return (
    <Page
      title="Scanning"
      accent={`${new URL(job.url).hostname}.`}
      lead={`Started ${when(job.created_at)}${run?.organisationName ? ` for ${run.organisationName}` : ""}.`}
      actions={<Link href={appPath("/dpdpa")} className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>{viewer.tier === "team" ? "All Scans" : "Your Scans"}</Link>}
    >
      {running ? <Refresh /> : null}
      <Flash error={error} />
      <section style={card} aria-labelledby="progress">
        <h2 id="progress" style={h2}>
          {job.status === "queued"
            ? `Waiting in the queue${job.queue_position ? `, position ${job.queue_position}` : ""}`
            : job.status === "running"
              ? "In progress"
              : job.status === "complete"
                ? "Finished"
                : (FAILURE[job.failure ?? ""] ?? "Stopped")}
        </h2>
        {job.failure_reason ? <p style={{ margin: 0, ...muted }}>{job.failure_reason}</p> : null}
        <ScanProgress target={Math.min(target, 99)} ceiling={Math.min(Math.max(ceiling, target), 99)} state={bar} />
        {STAGES.map(([stage, name]) => (
          <div key={stage} style={{ display: "flex", justifyContent: "space-between", gap: 16, ...row }}>
            <span style={{ font: "var(--text-body-sm)", color: "var(--ink)" }}>{name}</span>
            <span style={muted}>{state(stage)}</span>
          </div>
        ))}
        {running ? (
          <form action={cancelDpdpaScan}>
            <input type="hidden" name="id" value={job.job_id} />
            <Button type="submit" variant="outline">
              Cancel Scan
            </Button>
          </form>
        ) : null}
      </section>
    </Page>
  );
}
