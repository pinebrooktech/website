import type { JobView } from "./types";

const STAGES: [string, string, number][] = [
  ["start", "Opening the site", 5],
  ["S1", "Visit 1, ignoring the cookie banner", 20],
  ["S2", "Visit 2, accepting it", 20],
  ["S3", "Visit 3, rejecting it", 20],
  ["discovery", "Reading the privacy notice and contact pages", 15],
  ["analysis", "Checking the controls", 20],
];

export type Progress = {
  status: JobView["status"];
  target: number;
  ceiling: number;
  label: string;
  scanId: string | null;
  failure: string | null;
};

export function progressOf(job: Pick<JobView, "status" | "events" | "scan_id" | "failure">): Progress {
  let target = 0;
  let ceiling = 0;
  let label = job.status === "queued" ? "Waiting for the scanner" : STAGES[0][1];
  for (const [stage, name, weight] of STAGES) {
    const events = job.events.filter((event) => event.stage === stage);
    if (events.some((event) => event.state === "done" || event.state === "warning")) {
      target += weight;
      ceiling += weight;
    } else if (events.length) {
      target += weight / 2;
      ceiling += weight - 1;
      label = name;
    }
  }
  return {
    status: job.status,
    target: Math.min(target, 99),
    ceiling: Math.min(Math.max(ceiling, target), 99),
    label,
    scanId: job.scan_id,
    failure: job.failure,
  };
}
