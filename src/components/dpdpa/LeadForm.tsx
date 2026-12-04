"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { ConsentNotice } from "../ConsentNotice";
import { Button, Input } from "../ui";
import { ONBOARD } from "@/lib/onboard";

/**
 * Checklist or guide request. Collects the minimum: work email, plus name, organisation
 * and sector when `full` is set. Nothing is sent until the consent box is ticked.
 * After a successful send the visitor is taken to their free workspace: the readiness check when `after` is "readiness",
 * otherwise the workspace home. A secondary link below the form skips the email and starts the readiness check.
 */
export function LeadForm({
  id,
  topic,
  button,
  purpose,
  full = false,
  sector = "",
  after = "workspace",
}: {
  id: string;
  topic: string;
  button: string;
  purpose: string;
  full?: boolean;
  sector?: string;
  after?: "workspace" | "readiness";
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [org, setOrg] = useState("");
  const [sec, setSec] = useState(sector);
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setConsentError(true);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus("error");
      setMessage("Enter a valid work email.");
      return;
    }
    setStatus("submitting");
    try {
      const res = await fetch("/api/inquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "lead",
          firstname: name.trim(),
          companyName: org.trim(),
          email: email.trim(),
          sector: sec.trim(),
          topic,
          form: "dpdpa-lead",
          page: window.location.pathname,
          consent: true,
        }),
      });
      if (!res.ok) {
        let msg = "Something went wrong. Please try again.";
        try {
          msg = (await res.json()).message || msg;
        } catch {}
        throw new Error(msg);
      }
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  if (status === "success") {
    const next =
      after === "readiness"
        ? {
            href: ONBOARD.readiness,
            label: "Start the Readiness Check",
            line: "In your free workspace you can run the readiness check, save the results, track replies and request DPDPA support.",
          }
        : {
            href: ONBOARD.start,
            label: "Open Your Free Workspace",
            line: "In your free workspace you can track our replies, run the readiness check and request DPDPA support.",
          };
    return (
      <div role="status" className="flex flex-col gap-5">
        <p className="m-0 text-xl text-ink">Thanks. We will email you at {email.trim()}.</p>
        <p className="m-0 text-base text-text-muted">{next.line}</p>
        <div>
          <Button href={next.href} size="lg">
            {next.label} <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {full ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <Input id={`${id}-name`} label="Name" size="lg" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          <Input id={`${id}-email`} label="Work email" size="lg" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          <Input id={`${id}-org`} label="Organisation" size="lg" value={org} onChange={(e) => setOrg(e.target.value)} autoComplete="organization" />
          <Input id={`${id}-sector`} label="Sector" size="lg" value={sec} onChange={(e) => setSec(e.target.value)} />
        </div>
      ) : (
        <Input id={`${id}-email`} label="Work email" size="lg" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      )}

      <ConsentNotice
        id={`${id}-consent`}
        purpose={purpose}
        checked={consent}
        onChange={(v) => {
          setConsent(v);
          if (v) setConsentError(false);
        }}
        error={consentError}
      />

      {status === "error" && (
        <p role="alert" className="m-0 text-sm text-bad">
          {message}
        </p>
      )}

      <div>
        <Button type="submit" size="lg" disabled={status === "submitting"}>
          {status === "submitting" ? <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> : null}
          {button} <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-x-2 text-sm text-text-muted">
        <span>Prefer to skip the email?</span>
        <Button href={ONBOARD.readiness} variant="ghost" size="md">
          Start the Readiness Check
        </Button>
      </div>
    </form>
  );
}
