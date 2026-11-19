"use client";

import { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { ConsentNotice } from "../ConsentNotice";
import { ctaBtn } from "./styles";

const input =
  "w-full h-14 px-4 rounded-lg bg-[#131b30] border border-[#2a3553] text-white text-base placeholder:text-[#8a97b4] focus:outline-none focus:border-[#4fc3f0] focus-visible:ring-2 focus-visible:ring-[#4fc3f0]/40";
const label = "block mb-2 text-sm font-semibold text-white";

/**
 * Checklist or guide request. Collects the minimum: work email, plus name, organisation
 * and sector when `full` is set. Nothing is sent until the consent box is ticked.
 */
export function LeadForm({
  id,
  topic,
  button,
  purpose,
  full = false,
  sector = "",
}: {
  id: string;
  topic: string;
  button: string;
  purpose: string;
  full?: boolean;
  sector?: string;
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
    return (
      <p role="status" className="m-0 text-xl text-white">
        Thank you. We will email you at {email.trim()}.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      {full ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor={`${id}-name`} className={label}>Name</label>
            <input id={`${id}-name`} className={input} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
          <div>
            <label htmlFor={`${id}-email`} className={label}>Work email</label>
            <input id={`${id}-email`} type="email" required className={input} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div>
            <label htmlFor={`${id}-org`} className={label}>Organisation</label>
            <input id={`${id}-org`} className={input} value={org} onChange={(e) => setOrg(e.target.value)} autoComplete="organization" />
          </div>
          <div>
            <label htmlFor={`${id}-sector`} className={label}>Sector</label>
            <input id={`${id}-sector`} className={input} value={sec} onChange={(e) => setSec(e.target.value)} />
          </div>
        </div>
      ) : (
        <div>
          <label htmlFor={`${id}-email`} className={label}>Work email</label>
          <input id={`${id}-email`} type="email" required className={input} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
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
        <p role="alert" className="m-0 text-sm text-red-300">
          {message}
        </p>
      )}

      <div>
        <button type="submit" disabled={status === "submitting"} className={`${ctaBtn} disabled:opacity-70`}>
          {status === "submitting" ? <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> : null}
          {button} <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
