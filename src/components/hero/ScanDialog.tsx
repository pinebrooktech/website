"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button, Checkbox, Dialog, Input, Segmented } from "@/components/ui";
import { appPath } from "@/lib/paths";
import "./ScanDialog.css";

type Progress = { status: "queued" | "running" | "complete" | "failed" | "cancelled"; target: number; label: string; scanId: string | null };

const STORE = "pb-scan-job";
const POLL_MS = 4000;
const CHILDREN = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Not sure" },
];

const done = (status: Progress["status"]) => status === "complete" || status === "failed" || status === "cancelled";

export default function ScanDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [jobId, setJobId] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setJobId(sessionStorage.getItem(STORE));
  }, []);

  useEffect(() => {
    if (!open || !jobId || (progress && done(progress.status))) return;
    let stopped = false;
    let timer = 0;
    const poll = async () => {
      try {
        const response = await fetch(`/api/public/scan/${encodeURIComponent(jobId)}`, { cache: "no-store" });
        if (stopped) return;
        if (response.status === 404) {
          sessionStorage.removeItem(STORE);
          setJobId(null);
          setProgress(null);
          return;
        }
        if (response.ok) setProgress((await response.json()) as Progress);
      } catch {}
      if (!stopped) timer = window.setTimeout(poll, POLL_MS);
    };
    void poll();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [open, jobId, progress?.status]);

  const start = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/public/scan", { method: "POST", body: new FormData(event.currentTarget) });
      const body = (await response.json().catch(() => ({}))) as { jobId?: string; message?: string };
      if (!response.ok || !body.jobId) {
        setError(body.message ?? "The scan could not start. Try again in a minute.");
        return;
      }
      sessionStorage.setItem(STORE, body.jobId);
      setProgress(null);
      setJobId(body.jobId);
    } catch {
      setError("The scan could not start. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  const again = () => {
    sessionStorage.removeItem(STORE);
    setJobId(null);
    setProgress(null);
  };

  const view = appPath(`/claim?${new URLSearchParams({ job: jobId ?? "" })}`);
  const finished = progress ? done(progress.status) : false;
  const failed = progress?.status === "failed" || progress?.status === "cancelled";
  const percent = progress?.status === "complete" ? 100 : Math.floor(progress?.target ?? 0);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={jobId ? "Your scan" : "Scan your website"}
      description={jobId ? undefined : "A free check of your public website against the DPDPA. It takes a few minutes."}
    >
      {jobId ? (
        <div className="scan-dialog" aria-live="polite">
          <p className="scan-dialog__state">
            {failed ? "The scan did not finish." : progress?.status === "complete" ? "Your report is ready." : (progress?.label ?? "Starting")}
          </p>
          {failed ? null : (
            <div className="scan-dialog__progress">
              <div className="scan-dialog__bar" role="progressbar" aria-label="Scan progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
                <span className="scan-dialog__fill" style={{ width: `${percent}%` }} />
              </div>
              <span className="scan-dialog__percent" aria-hidden="true">
                {percent}%
              </span>
            </div>
          )}
          {finished && !failed ? null : (
            <p className="scan-dialog__note">
              {failed ? "Try again with the same address, or a different one." : "You can view the report now. Sign in, and it opens as soon as the scan finishes."}
            </p>
          )}
          {failed ? (
            <Button type="button" onClick={again}>
              Try again
            </Button>
          ) : (
            <Button href={view}>View report</Button>
          )}
        </div>
      ) : (
        <form className="scan-dialog" onSubmit={start}>
          <Input label="Website address" name="url" type="text" required inputMode="url" placeholder="https://www.example.com" autoComplete="url" />
          <div className="scan-dialog__ask">
            <span className="scan-dialog__label" aria-hidden="true">
              Does this website collect children&apos;s data?
            </span>
            <Segmented name="children" label="Does this website collect children's data?" options={CHILDREN} defaultValue="unsure" />
          </div>
          <Checkbox name="attest" required label="I'm authorised to assess this website" />
          {error ? (
            <p role="alert" className="scan-dialog__error">
              {error}
            </p>
          ) : null}
          <Button type="submit" disabled={sending}>
            {sending ? "Starting" : "Start scan"}
          </Button>
        </form>
      )}
    </Dialog>
  );
}
