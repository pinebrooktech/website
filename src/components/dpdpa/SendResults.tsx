"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { RETENTION } from "../ConsentNotice";

/*
  One click from the readiness dashboard: sends the visitor's answers and scores to PineBrook, where
  the team reads them under Queries in Accounts. The visitor follows the request here: the reference
  and tracking token Accounts returns are kept in this browser, and the status and the team's reply
  are fetched through /api/inquire-status. Nothing goes to any other service.
*/

const KEY = "pb_readiness_request";

type Sent = { ref: string; track: string; at: number };
type Status = { label: string; status: string; reply: string; repliedAt: string | null };

const field = "w-full text-base text-[#0b1326] bg-white border border-[#bfcee9] rounded-[10px] px-4 py-3 focus-visible:outline-2 focus-visible:outline-[#0066D6] focus-visible:outline-offset-2";
const primaryBtn = "inline-flex items-center gap-3 bg-[#0066D6] hover:bg-[#0a55ad] text-white font-semibold text-lg px-7 py-[18px] rounded-[10px] cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
const ghostBtn = "font-semibold text-[15px] text-[#0a55ad] bg-transparent border border-[#bfcee9] px-5 py-3 rounded-[10px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

function load(): Sent | null {
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return value && typeof value.ref === "string" && typeof value.track === "string" ? value : null;
  } catch {
    return null;
  }
}

/** The visitor's request kept in this browser, and its status from Accounts. */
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
        // Past the retention period, or removed: nothing left to follow.
        localStorage.removeItem(KEY);
        setSent(null);
        setStatus(null);
      } else if (response.ok) setStatus(await response.json());
    } catch {
      /* the status stays as it was */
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

  const remember = (record: Sent) => {
    localStorage.setItem(KEY, JSON.stringify(record));
    setSent(record);
    setStatus(null);
    void check(record);
  };

  return { sent, status, checking, check, remember };
}

function SentCard({ sent, status, checking, check }: { sent: Sent; status: Status | null; checking: boolean; check: (record: Sent) => void }) {
  return (
    <div className="border border-[#0066D6] rounded-2xl p-5 bg-[#eff5fd] flex flex-col gap-2" data-sent={sent.ref}>
      <div className="flex items-center gap-2 font-display text-xl">
        <Check className="w-5 h-5 text-[#0066D6]" aria-hidden="true" /> Sent to PineBrook
      </div>
      <p className="m-0 text-base text-[#374662]">
        Reference <strong className="font-mono">{sent.ref}</strong>. Status: <strong data-status>{status ? status.label : "Received"}</strong>
        {!status || status.status === "new" ? ". The team replies within a working day." : "."}
      </p>
      {status?.reply ? (
        <p className="m-0 text-base text-[#0b1326] bg-white border border-[#bfcee9] rounded-xl p-4 whitespace-pre-wrap" data-reply>
          <span className="block text-sm text-[#566485]">
            PineBrook replied{status.repliedAt ? ` on ${new Date(status.repliedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : ""}
          </span>
          {status.reply}
        </p>
      ) : null}
      <div>
        <button type="button" onClick={() => check(sent)} disabled={checking} className={ghostBtn}>
          {checking ? "Checking…" : "Check status"}
        </button>
      </div>
    </div>
  );
}

/** A request already sent from this browser, with its status. Shown above the assessment so it can be followed any time. */
export function TrackedRequest() {
  const { sent, status, checking, check } = useTracked();
  return sent ? <SentCard sent={sent} status={status} checking={checking} check={check} /> : null;
}

export function SendResults({
  org,
  details,
}: {
  org: { name: string; person: string; email: string };
  details: Record<string, unknown>;
}) {
  const [email, setEmail] = useState(org.email);
  const { sent, status, checking, check, remember } = useTracked();
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  const send = async () => {
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      setError("Enter your work email so we can reply.");
      setState("error");
      return;
    }
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/inquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "lead",
          form: "readiness-booking",
          firstname: org.person.trim(),
          companyName: org.name.trim(),
          email: address,
          topic: "DPDPA readiness check",
          page: window.location.pathname,
          consent: true,
          details,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.ref || !data.track) throw new Error(data.message || "Something went wrong. Please try again.");
      remember({ ref: data.ref, track: data.track, at: Date.now() });
      setState("idle");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Something went wrong. Please try again.");
      setState("error");
    }
  };

  if (sent) return <SentCard sent={sent} status={status} checking={checking} check={check} />;

  return (
    <div className="border border-[#bfcee9] rounded-2xl p-5 bg-[#f8fafd] flex flex-col gap-3">
      <div className="font-display text-xl">Talk to PineBrook about these results</div>
      <p className="m-0 text-base text-[#374662]">One click sends your answers and scores to our team, and you can follow the reply here.</p>
      {org.email ? null : (
        <label className="flex flex-col gap-2 text-base text-[#374662]">
          Work email
          <input type="email" className={field} value={email} placeholder="you@company.com" autoComplete="email" onChange={(e) => setEmail(e.target.value)} />
        </label>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={() => void send()} disabled={state === "sending"} className={primaryBtn}>
          {state === "sending" ? "Sending…" : "Send my results to PineBrook"} <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
      {state === "error" && error ? (
        <p role="alert" className="m-0 text-sm text-red-600">
          {error}
        </p>
      ) : null}
      <p className="m-0 text-xs leading-relaxed text-[#566485]">
        By sending, you agree PineBrook uses your answers, scores and {org.email ? `email (${org.email})` : "email"} only to reply and prepare a call. Deleted after {RETENTION}. See the{" "}
        <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 text-[#0a55ad]">
          Privacy Policy
        </Link>
        .
      </p>
    </div>
  );
}
