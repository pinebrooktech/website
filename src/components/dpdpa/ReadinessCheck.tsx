"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { useInquiryModal } from "../../contexts/InquiryModalContext";
import { DPDPA_DEADLINE } from "@/lib/seo/dpdpa";
import { SendResults, TrackedRequest } from "./SendResults";

/*
  DPDPA readiness assessor. Rules as data: each area has a weight, its questions and a fix.
  Scoring: Yes 2, Partly 1, No or Not sure 0. Area % = points / max. Overall = weighted
  average of the areas that apply. Red under 40, Amber under 70, Green 70+.
*/

type Area = { n: string; w: number; kids?: true; q: string[]; f: string };

const AREAS: Area[] = [
  { n: "Notice", w: 8, q: ["A plain-language notice is shown wherever personal data is collected", "The notice is offered in the languages your users use"], f: "Add itemised notices at every form, in English and local languages" },
  { n: "Consent", w: 14, q: ["Consent is taken separately for each purpose (not bundled or pre-ticked) and recorded", "Users can withdraw consent as easily as they gave it, and it reaches every system"], f: "Implement a consent record and withdrawal that reaches every system" },
  { n: "Purpose and minimisation", w: 8, q: ["Every data field collected is mapped to a stated purpose", "Data is used only for the purpose notified"], f: "Build a data map and remove fields with no purpose" },
  { n: "Retention and erasure", w: 10, q: ["Retention periods are defined for each data type", "Data is deleted automatically when the purpose ends, backups included"], f: "Set retention rules and automate deletion, including backups" },
  { n: "People's rights", w: 10, q: ["A channel exists for access, correction, erasure and nomination requests", "Requests and grievances are tracked and answered within set timelines"], f: "Launch a rights-request workflow with identity checks, timers and a named grievance contact" },
  { n: "Security safeguards", w: 16, q: ["Personal data is encrypted in transit and at rest", "Admin access is role-based with MFA and is reviewed regularly", "Vulnerability testing is done regularly and findings are fixed"], f: "Encrypt data, enforce MFA and roles, test and fix vulnerabilities" },
  { n: "Logging and breach", w: 10, q: ["Access and change logs are kept for at least one year and monitored", "A tested breach plan exists (Board, affected people, CERT-In)"], f: "Centralise logs with alerts and run a breach drill" },
  { n: "Children's data", w: 6, kids: true, q: ["Age is checked where minors may use the service", "Verifiable parental consent is taken; no tracking or targeted ads for children"], f: "Add age checks and parental consent; switch off tracking for minors" },
  { n: "Vendors and processors", w: 8, q: ["A register lists every vendor handling personal data and what they receive", "Vendor contracts include data-protection and deletion terms"], f: "Build a vendor register and update contracts" },
  { n: "Governance", w: 10, q: ["A named owner or DPO and a grievance contact are published", "Management gets regular privacy reports and staff are trained"], f: "Name an owner, publish the grievance contact, start staff training" },
];

const OPTS = [
  { l: "Yes", v: 2 },
  { l: "Partly", v: 1 },
  { l: "No", v: 0 },
  { l: "Not sure", v: -1 },
];
const SECTORS = ["Healthcare", "BFSI", "EdTech", "Retail / E-commerce", "Other"];
const SIZES = [
  { v: "S", l: "Under 1 lakh" },
  { v: "M", l: "1 to 10 lakh" },
  { v: "L", l: "Over 10 lakh" },
];

type Rag = "R" | "A" | "G";
const rag = (p: number): Rag => (p < 40 ? "R" : p < 70 ? "A" : "G");
const RAG_BG: Record<Rag, string> = { R: "bg-[#c2384c]", A: "bg-[#d8912a]", G: "bg-[#14806f]" };
const RAG_HEX: Record<Rag, string> = { R: "#c2384c", A: "#d8912a", G: "#14806f" };
const RAG_NAME: Record<Rag, string> = { R: "Red", A: "Amber", G: "Green" };

const field = "w-full text-lg text-[#0b1326] bg-white border border-[#bfcee9] rounded-[10px] px-4 py-3 focus-visible:outline-2 focus-visible:outline-[#0066D6] focus-visible:outline-offset-2";
const ghostBtn = "font-semibold text-[17px] text-[#0a55ad] bg-transparent border border-[#bfcee9] px-6 py-4 rounded-[10px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";
const primaryBtn = "inline-flex items-center gap-3 bg-[#0066D6] hover:bg-[#0a55ad] text-white font-semibold text-lg px-7 py-[18px] rounded-[10px] cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed";
const panel = "bg-white border border-[#bfcee9] rounded-3xl p-6 md:p-10 flex flex-col gap-7";

type Gap = { i: number; j: number; v: number; sv: number };

function score(active: number[], answers: Record<string, number>) {
  let tw = 0;
  let ts = 0;
  const areas: { i: number; p: number }[] = [];
  const gaps: Gap[] = [];
  for (const i of active) {
    const x = AREAS[i];
    let s = 0;
    x.q.forEach((_, j) => {
      const v = answers[`${i}-${j}`];
      s += Math.max(0, v);
      if (v < 2) gaps.push({ i, j, v, sv: x.w * (2 - Math.max(0, v)) });
    });
    const p = (s / (x.q.length * 2)) * 100;
    areas.push({ i, p });
    tw += x.w;
    ts += (x.w * p) / 100;
  }
  gaps.sort((a, b) => b.sv - a.sv);
  return { total: Math.round((ts / tw) * 100), areas, gaps };
}

export function ReadinessCheck() {
  const { openModal } = useInquiryModal();
  const [org, setOrg] = useState({ name: "", person: "", email: "", sector: SECTORS[0], size: "S", kids: false });
  const [answers, setAnswers] = useState<Record<string, number>>({});
  // step 0 is the intake; 1..active.length are areas; past that is the dashboard.
  const [step, setStep] = useState(0);

  const active = AREAS.map((_, i) => i).filter((i) => !AREAS[i].kids || org.kids);
  const done = step > active.length;
  const areaIdx = step >= 1 && !done ? active[step - 1] : -1;
  const area = areaIdx >= 0 ? AREAS[areaIdx] : null;
  const areaComplete = area ? area.q.every((_, j) => answers[`${areaIdx}-${j}`] !== undefined) : true;

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  return (
    <div className="flex flex-wrap gap-10 items-start">
      {/* Area rail */}
      <ol className="list-none m-0 p-0 flex-[1_1_220px] flex flex-col gap-1" aria-label="Steps">
        {["About you", ...active.map((i) => AREAS[i].n)].map((name, s) => {
          const isCur = !done && s === step;
          const isDone = done || s < step;
          return (
            <li
              key={name}
              aria-current={isCur ? "step" : undefined}
              className={`flex gap-3 items-center px-4 py-2.5 rounded-[10px] text-base border ${
                isCur ? "bg-white border-[#0066D6] text-[#0b1326] font-semibold" : `border-transparent ${isDone ? "text-[#0a55ad]" : "text-[#374662]"}`
              }`}
            >
              <span className="w-5 flex justify-center" aria-hidden="true">
                {isDone ? (
                  <Check className="w-4 h-4 text-[#0066D6]" strokeWidth={2.25} />
                ) : isCur ? (
                  <ArrowRight className="w-4 h-4 text-[#0066D6]" strokeWidth={2.25} />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8697be]"></span>
                )}
              </span>
              <span>{name}</span>
            </li>
          );
        })}
      </ol>

      <div className="flex-[3_1_520px] min-w-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={done ? "result" : `s-${step}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
          >
            {step === 0 ? (
              <div className="flex flex-col gap-6">
              <TrackedRequest />
              <form
                className={panel}
                onSubmit={(e) => {
                  e.preventDefault();
                  setStep(1);
                }}
              >
                <div className="font-mono text-sm text-[#566485]">STEP 1 OF {active.length + 1}</div>
                <h3 className="m-0 font-display text-[28px] md:text-[38px] leading-[1.15] font-medium">Tell us about your organisation</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="flex flex-col gap-2 text-base text-[#374662]">
                    Organisation (optional)
                    <input className={field} value={org.name} placeholder="e.g. City Hospital" onChange={(e) => setOrg({ ...org, name: e.target.value })} />
                  </label>
                  <label className="flex flex-col gap-2 text-base text-[#374662]">
                    Your name (optional)
                    <input className={field} value={org.person} autoComplete="name" onChange={(e) => setOrg({ ...org, person: e.target.value })} />
                  </label>
                  <label className="flex flex-col gap-2 text-base text-[#374662]">
                    Work email (optional)
                    <input type="email" className={field} value={org.email} placeholder="to send results to us in one click" autoComplete="email" onChange={(e) => setOrg({ ...org, email: e.target.value })} />
                  </label>
                  <label className="flex flex-col gap-2 text-base text-[#374662]">
                    Sector
                    <select className={field} value={org.sector} onChange={(e) => setOrg({ ...org, sector: e.target.value })}>
                      {SECTORS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </label>
                  <label className="flex flex-col gap-2 text-base text-[#374662]">
                    People whose data you hold
                    <select className={field} value={org.size} onChange={(e) => setOrg({ ...org, size: e.target.value })}>
                      {SIZES.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
                    </select>
                  </label>
                  <label className="flex flex-col gap-2 text-base text-[#374662]">
                    Do you serve children (under 18)?
                    <select className={field} value={org.kids ? "Yes" : "No"} onChange={(e) => setOrg({ ...org, kids: e.target.value === "Yes" })}>
                      <option>No</option>
                      <option>Yes</option>
                    </select>
                  </label>
                </div>
                <div>
                  <button type="submit" className={primaryBtn}>
                    Start the assessment <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </form>
              </div>
            ) : area ? (
              <div className={panel}>
                <div className="flex justify-between gap-4 font-mono text-sm text-[#566485]">
                  <span>STEP {step + 1} OF {active.length + 1}</span>
                  <span>{area.n.toUpperCase()}</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#dde6f4]" role="progressbar" aria-valuemin={0} aria-valuemax={active.length} aria-valuenow={step - 1} aria-label="Progress">
                  <div className="h-1.5 rounded-full bg-[#0066D6] transition-[width] duration-300" style={{ width: `${((step - 1) / active.length) * 100}%` }}></div>
                </div>
                <h3 className="m-0 font-display text-[28px] md:text-[38px] leading-[1.15] font-medium">{area.n}</h3>
                {area.q.map((q, j) => {
                  const k = `${areaIdx}-${j}`;
                  return (
                    <fieldset key={k} className="m-0 p-0 border-0 border-t border-[#d9e2f1] pt-5 flex flex-col gap-3">
                      <legend className="float-left w-full mb-3 text-lg md:text-xl text-[#0b1326]">{q}</legend>
                      <div className="flex flex-wrap gap-2">
                        {OPTS.map((o) => {
                          const on = answers[k] === o.v;
                          return (
                            <button
                              key={o.l}
                              type="button"
                              aria-pressed={on}
                              onClick={() => setAnswers({ ...answers, [k]: o.v })}
                              className={`text-base px-5 py-3 rounded-full border cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#0066D6] focus-visible:outline-offset-2 ${
                                on ? "bg-[#0b1326] border-[#0b1326] text-white" : "bg-white border-[#bfcee9] text-[#0b1326] hover:border-[#0066D6] hover:bg-[#eff5fd]"
                              }`}
                            >
                              {o.l}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  );
                })}
                <div className="flex flex-wrap gap-4">
                  <button type="button" onClick={() => setStep(step - 1)} className={ghostBtn}>Back</button>
                  <button type="button" disabled={!areaComplete} onClick={() => setStep(step + 1)} className={primaryBtn}>
                    {step === active.length ? "See my dashboard" : "Next"} <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : (
              <Dashboard
                org={org}
                active={active}
                answers={answers}
                onBook={() => openModal("DPDPA readiness check", readinessDetails(org, active, answers))}
                details={readinessDetails(org, active, answers)}
                onReset={reset}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** What a booking from the dashboard sends with the enquiry: the intake, each answer and the scores. */
function readinessDetails(org: { name: string; sector: string; size: string; kids: boolean }, active: number[], answers: Record<string, number>) {
  const r = score(active, answers);
  const label = (v: number | undefined) => OPTS.find((o) => o.v === v)?.l ?? "";
  return {
    organisation: org.name,
    sector: org.sector,
    peopleData: SIZES.find((s) => s.v === org.size)?.l ?? org.size,
    servesChildren: org.kids ? "Yes" : "No",
    overallScore: `${r.total}%`,
    areaScores: Object.fromEntries(r.areas.map((a) => [AREAS[a.i].n, `${Math.round(a.p)}% (${RAG_NAME[rag(a.p)]})`])),
    answers: Object.fromEntries(active.flatMap((i) => AREAS[i].q.map((q, j) => [`${AREAS[i].n}: ${q}`, label(answers[`${i}-${j}`])]))),
  };
}

function Dashboard({
  org,
  active,
  answers,
  onBook,
  details,
  onReset,
}: {
  org: { name: string; person: string; email: string; sector: string; size: string };
  active: number[];
  answers: Record<string, number>;
  onBook: () => void;
  details: Record<string, unknown>;
  onReset: () => void;
}) {
  const r = score(active, answers);
  const count = (c: Rag) => r.areas.filter((a) => rag(a.p) === c).length;
  const red = count("R");
  const amber = count("A");
  const notSure = r.gaps.filter((g) => g.v === -1).length;
  const days = Math.max(0, Math.ceil((DPDPA_DEADLINE.getTime() - Date.now()) / 864e5));
  const weeks = Math.round(3 + red * 1.5 + amber * 0.7);
  const next = r.total < 40 ? "Assess, then fix and build now" : r.total < 70 ? "Targeted fix and build" : "Run: monitoring and annual re-assessment";
  const n = Math.ceil(r.gaps.length / 3);
  const phases: [string, Gap[]][] = [
    ["Now (days 1-30)", r.gaps.slice(0, n)],
    ["Next (days 31-60)", r.gaps.slice(n, 2 * n)],
    ["Then (days 61-90)", r.gaps.slice(2 * n)],
  ];
  const tc = RAG_HEX[rag(r.total)];
  const kpi = "border border-[#d9e2f1] rounded-2xl p-5 bg-[#f8fafd] flex flex-col items-center justify-center gap-2 text-center";
  const kpiLabel = "text-sm text-[#566485]";

  return (
    <div className={`${panel} gap-10`} aria-live="polite">
      <div className="flex flex-col gap-2">
        <h3 className="m-0 font-display text-[28px] md:text-[38px] font-medium leading-tight">{org.name.trim() || "Your organisation"}: readiness dashboard</h3>
        <p className="m-0 text-sm text-[#566485]">{org.sector} · self-declared answers, to be validated with evidence · not legal advice</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={kpi}>
          <div className="w-24 h-24 rounded-full grid place-items-center" style={{ background: `conic-gradient(${tc} ${r.total}%, #dde6f4 0)` }}>
            <span className="w-[72px] h-[72px] rounded-full bg-[#f8fafd] grid place-items-center font-display text-3xl tabular-nums">{r.total}</span>
          </div>
          <span className={kpiLabel}>Readiness score out of 100</span>
        </div>
        <div className={kpi}>
          <div className="flex gap-2">
            {(["R", "A", "G"] as Rag[]).map((c) => (
              <span key={c} className={`${RAG_BG[c]} text-white font-mono text-lg rounded-lg px-3 py-1 tabular-nums`} aria-label={`${count(c)} ${RAG_NAME[c]}`}>
                {count(c)}
              </span>
            ))}
          </div>
          <span className={kpiLabel}>Areas Red / Amber / Green</span>
        </div>
        <div className={kpi}>
          <span className="font-display text-4xl tabular-nums">{days}</span>
          <span className={kpiLabel}>days to core duties (13 May 2027)</span>
        </div>
        <div className={kpi}>
          <span className="font-display text-4xl tabular-nums">~{weeks} wks</span>
          <span className={kpiLabel}>indicative fix effort</span>
        </div>
      </div>

      <div className="border-l-4 border-[#0066D6] bg-[#eff5fd] rounded-r-2xl p-5 flex flex-col gap-2">
        <div className="font-display text-2xl">Recommended next step: {next}</div>
        <p className="m-0 text-base text-[#374662]">
          {r.gaps.length} gaps found{notSure ? `, ${notSure} marked Not sure (verify with evidence)` : ""}.{" "}
          {org.size === "L"
            ? "With this volume of data you may be named a Significant Data Fiduciary (DPO in India, independent audit, annual DPIA). Confirm with your counsel."
            : "Check whether Significant Data Fiduciary duties could apply as you grow."}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <h4 className="m-0 font-display text-2xl font-medium">Readiness by area</h4>
        {r.areas.map((a) => (
          <div key={a.i} className="grid grid-cols-[minmax(0,130px)_1fr_48px] md:grid-cols-[220px_1fr_48px] gap-4 items-center text-base">
            <span>{AREAS[a.i].n}</span>
            <div className="h-3 rounded-full bg-[#dde6f4]">
              <div className={`h-3 rounded-full ${RAG_BG[rag(a.p)]}`} style={{ width: `${a.p}%` }}></div>
            </div>
            <span className="font-mono text-sm text-[#566485] tabular-nums">{Math.round(a.p)}%</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <h4 className="m-0 font-display text-2xl font-medium">Top priority gaps</h4>
        {r.gaps.length === 0 ? (
          <p className="m-0 text-base text-[#374662]">No gaps found.</p>
        ) : (
          <ul className="list-none m-0 p-0 flex flex-col">
            {r.gaps.slice(0, 8).map((g) => (
              <li key={`${g.i}-${g.j}`} className="py-4 border-t border-[#d9e2f1] flex flex-col gap-1 text-base">
                <div>
                  <span className={`${g.v === 1 ? RAG_BG.A : RAG_BG.R} text-white text-xs font-semibold rounded-full px-2.5 py-0.5 mr-2 align-middle`}>
                    {g.v === 1 ? "Partly" : g.v === 0 ? "No" : "Not sure"}
                  </span>
                  <b>{AREAS[g.i].n}:</b> {AREAS[g.i].q[g.j]}
                </div>
                <span className="text-sm text-[#566485]">Fix: {AREAS[g.i].f}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <h4 className="m-0 font-display text-2xl font-medium">Your 90-day roadmap</h4>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          {phases.map(([t, gs]) => {
            const fixes = [...new Set(gs.map((g) => AREAS[g.i].f))];
            return (
              <div key={t} className="border border-[#bfcee9] rounded-2xl p-5 bg-[#f8fafd] flex flex-col gap-2">
                <div className="font-display text-xl">{t}</div>
                <ul className="m-0 pl-5 list-disc text-base text-[#374662] flex flex-col gap-1">
                  {(fixes.length ? fixes : ["Maintain and monitor"]).map((f) => <li key={f}>{f}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <p className="m-0 text-sm text-[#566485]">
        Method: Yes 2, Partly 1, No or Not sure 0. Area score = points / max; overall = weighted average of areas. Red under 40, Amber under 70. Effort is illustrative.
      </p>

      <SendResults org={org} details={details} />

      <div className="flex flex-wrap gap-4">
        <button type="button" onClick={onBook} className={ghostBtn}>
          Book a findings walkthrough instead
        </button>
        <button type="button" onClick={onReset} className={ghostBtn}>Start again</button>
      </div>
    </div>
  );
}
