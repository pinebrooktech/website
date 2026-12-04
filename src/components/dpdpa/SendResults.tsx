"use client";

import { useCallback, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button, Card } from "../ui";

const KEY = "pb_readiness_request";

type Sent = { ref: string; track: string; at: number };
type Status = { label: string; status: string; reply: string; repliedAt: string | null };

function load(): Sent | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return value && typeof value.ref === "string" && typeof value.track === "string" ? value : null;
  } catch {
    return null;
  }
}

function useTracked() {
  const [sent, setSent] = useState<Sent | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [checking, setChecking] = useState(false);

  const check = useCallback(async (record: Sent) => {
    setChecking(true);
    try {
      const response = await fetch("/api/inquire-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: record.ref, track: record.track }),
      });
      if (response.status === 404) {
        localStorage.removeItem(KEY);
        setSent(null);
        setStatus(null);
      } else if (response.ok) setStatus(await response.json());
    } catch {
    }
    setChecking(false);
  }, []);

  useEffect(() => {
    const record = load();
    if (record) {
      setSent(record);
      void check(record);
    }
  }, [check]);

  return { sent, status, checking, check };
}

function SentCard({ sent, status, checking, check }: { sent: Sent; status: Status | null; checking: boolean; check: (record: Sent) => void }) {
  return (
    <Card className="flex flex-col gap-2 border-primary" data-sent={sent.ref}>
      <div className="flex items-center gap-2 font-display text-xl text-ink">
        <Check className="w-5 h-5 text-accent-text" aria-hidden="true" /> Sent to PineBrook
      </div>
      <p className="m-0 text-base text-text-muted">
        Reference <strong className="font-mono">{sent.ref}</strong>. Status: <strong data-status>{status ? status.label : "Received"}</strong>
        {!status || status.status === "new" ? ". The team replies within a working day." : "."}
      </p>
      {status?.reply ? (
        <p className="m-0 text-base text-ink bg-surface-alt border border-edge rounded-xl p-4 whitespace-pre-wrap" data-reply>
          <span className="block text-sm text-text-muted">
            PineBrook replied{status.repliedAt ? ` on ${new Date(status.repliedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : ""}
          </span>
          {status.reply}
        </p>
      ) : null}
      <div>
        <Button variant="secondary" onClick={() => check(sent)} disabled={checking}>
          {checking ? "Checking…" : "Check Status"}
        </Button>
      </div>
    </Card>
  );
}

export function TrackedRequest() {
  const { sent, status, checking, check } = useTracked();
  return sent ? <SentCard sent={sent} status={status} checking={checking} check={check} /> : null;
}
