import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/Button";
import { when } from "@/components/dpdpa";
import { Denied, Flash, Page } from "@/components/Page";
import { card, h2, muted, row } from "@/components/parts";
import { Refresh } from "@/components/Refresh";
import { dpdpaViewer, owns } from "@/lib/dpdpa/access";
import { ScannerError, getJob } from "@/lib/dpdpa/client";
import { runByJob, syncRuns } from "@/lib/dpdpa/runs";
import { record } from "@/lib/audit";
import { actorOf, pageAccess } from "@/lib/session";
import { cancelDpdpaScan } from "../../actions";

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

const FAILURE: Record<string, string> = {
  url_rejected: "The scanner refused that address.",
  scan_error: "The scan stopped with an error.",
  timeout: "The scan took too long and was stopped.",
  cancelled: "The scan was cancelled.",
};

export default async function JobPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const path = `/dpdpa/jobs/${id}`;
  const { user, allowed } = await pageAccess("dpdpa.scan", path);
  if (!allowed) return <Denied title="DPDPA" accent="scan." />;
  const viewer = dpdpaViewer(user!);
  const { error } = await searchParams;
  // A client follows only scans in their own history, and gets the same answer as for a missing one otherwise.
  const run = await runByJob(id);
  if (viewer.tier !== "team" && !owns(viewer, run)) {
    await record(actorOf(user), "access.denied", path, { kind: "page", permission: "dpdpa.scan" });
    return <Page title="DPDPA" accent="scan." lead="That scan is not known to the scanner." />;
  }
  if (run) await syncRuns(viewer.caller, [run]);

  let job;
  try {
    job = await getJob(viewer.caller, id);
  } catch (failure) {
    if (!(failure instanceof ScannerError)) throw failure;
    return <Page title="DPDPA" accent="scan." lead={failure.status === 404 ? "That scan is not known to the scanner." : failure.message} />;
  }
  if (job.status === "complete" && job.scan_id) redirect(`/dpdpa/scans/${encodeURIComponent(job.scan_id)}`);

  const running = job.status === "queued" || job.status === "running";
  const state = (stage: string) => {
    const events = job.events.filter((event) => event.stage === stage);
    if (events.some((event) => event.state === "error")) return "Failed";
    if (events.some((event) => event.state === "done" || event.state === "warning")) return "Done";
    if (events.length) return "Working";
    return "Waiting";
  };

  return (
    <Page
      title="Scanning"
      accent={`${new URL(job.url).hostname}.`}
      lead={`Started ${when(job.created_at)}${run?.organisationName ? ` for ${run.organisationName}` : ""}. ${running ? "This page updates by itself, and the report opens here when the scan finishes." : ""}`}
      actions={<Link href="/dpdpa" className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>{viewer.tier === "team" ? "All Scans" : "Your Scans"}</Link>}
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
