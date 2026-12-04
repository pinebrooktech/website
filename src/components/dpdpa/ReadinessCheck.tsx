"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { useInquiryModal } from "../../contexts/InquiryModalContext";
import { DPDPA_DEADLINE } from "@/lib/seo/dpdpa";
import { ANSWERS, SECTORS, SIZES, areasFor, questionKey, scoreAnswers, type AreaResult, type Gap } from "@/lib/dpdpa/readiness";
import { Button, Chip, GlassPanel, Input, Select } from "../ui";
import { ScanBand } from "../site/ScanBand";
import { SaveCheck } from "./SaveCheck";
import { SendResults, TrackedRequest } from "./SendResults";

/*
  The DPDPA readiness form, one component for the public page and the workspace. The areas, questions, weights and the
  scoring are not here: they are lib/services/catalogue.ts and lib/dpdpa/readiness.ts (decision D8), which the workspace
  check scores with too. On the public page the check ends on a dashboard in this browser. In the workspace it ends by
  posting the answers to the server action it is given, which stores the check.
*/

type Kids = "yes" | "no";
type Org = { name: string; person: string; email: string; website: string; sector: string; size: string; kids: Kids };

/** A server action that takes the finished form. The workspace passes startReadinessCheck. */
export type WorkspaceMode = { action: (form: FormData) => void | Promise<void> };

type Rag = "R" | "A" | "G";
/** Not sure scores nothing, so an area answered that way reads Red with the rest of the gaps. */
const ragOf = (band: string): Rag => (band === "ok" ? "G" : band === "mostly" ? "A" : "R");
const RAG_BG: Record<Rag, string> = { R: "bg-bad", A: "bg-warn", G: "bg-ok" };
const RAG_HEX: Record<Rag, string> = { R: "var(--tone-bad)", A: "var(--tone-warn)", G: "var(--tone-ok)" };
const RAG_NAME: Record<Rag, string> = { R: "Red", A: "Amber", G: "Green" };
const ragOfScore = (total: number): Rag => (total < 40 ? "R" : total < 70 ? "A" : "G");

const panel = "flex flex-col gap-7";

/** The last step's button in the workspace: it posts the form, and says so while it does. */
function SubmitWhen({ ready, children }: { ready: boolean; children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" disabled={!ready || pending}>
      {pending ? "Saving…" : children} <ArrowRight className="w-5 h-5" aria-hidden="true" />
    </Button>
  );
}

export function ReadinessCheck({ workspace }: { workspace?: WorkspaceMode }) {
  const [org, setOrg] = useState<Org>({ name: "", person: "", email: "", website: "", sector: SECTORS[0], size: "S", kids: "no" });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  // step 0 is the intake; 1..areas.length are areas; past that is the dashboard.
  const [step, setStep] = useState(0);

  const areas = areasFor({ kids: org.kids });
  const last = areas.length;
  const done = step > last;
  const area = step >= 1 && !done ? areas[step - 1] : null;
  const areaComplete = area ? area.questions.every((_, j) => answers[questionKey(area, j)] !== undefined) : true;
  const full = { ...answers, kids: org.kids };
  const ends = Boolean(workspace) && step === last;

  // Next and Back leave the reader where the button was. If the new step's top is above the fold, or under the fixed header
  // on a phone, bring it into view.
  const top = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    const box = top.current;
    const gap = box?.getBoundingClientRect().top ?? 0;
    // A plain window scroll: the website's smooth scrolling follows it, where scrollIntoView's own animation fights it.
    if (box && gap < 96) window.scrollTo({ top: window.scrollY + gap - 112, behavior: "auto" });
  }, [step]);

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  const areaBody = area ? (
    <>
      <div className="flex justify-between gap-4 text-sm text-text-muted">
        <span>Step {step + 1} of {areas.length + 1}</span>
        <span>{area.name}</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={areas.length} aria-valuenow={step - 1} aria-label="Progress">
        <div className="h-1.5 rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${((step - 1) / areas.length) * 100}%` }}></div>
      </div>
      <h2 className="m-0 font-display text-[28px] md:text-[38px] leading-[1.15] font-medium text-ink">{area.name}</h2>
      {area.questions.map((q, j) => {
        const k = questionKey(area, j);
        return (
          <fieldset key={k} className="m-0 p-0 border-0 border-t border-rule pt-5 flex flex-col gap-3">
            <legend className="float-left w-full mb-3 text-lg md:text-xl text-ink">{q}</legend>
            <div className="flex flex-wrap gap-2">
              {ANSWERS.map((o) => (
                <Chip key={o.value} selected={answers[k] === o.value} onClick={() => setAnswers({ ...answers, [k]: o.value })} className="px-5 text-base">
                  {o.label}
                </Chip>
              ))}
            </div>
          </fieldset>
        );
      })}
      <div className="flex flex-wrap gap-4">
        <Button variant="secondary" size="lg" onClick={() => setStep(step - 1)}>Back</Button>
        {ends ? (
          <SubmitWhen ready={areaComplete}>See My Result</SubmitWhen>
        ) : (
          <Button size="lg" disabled={!areaComplete} onClick={() => setStep(step + 1)}>
            {step === last ? "See My Dashboard" : "Next"} <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Button>
        )}
      </div>
    </>
  ) : null;

  return (
    <div ref={top} className="flex flex-wrap gap-10 items-start scroll-mt-28">
      {/* Area rail */}
      <ol className="list-none m-0 p-0 flex-[1_1_220px] flex flex-col gap-1" aria-label="Steps">
        {["About you", ...areas.map((a) => a.name)].map((name, s) => {
          const isCur = !done && s === step;
          const isDone = done || s < step;
          return (
            <li
              key={name}
              aria-current={isCur ? "step" : undefined}
              className={`flex gap-3 items-center px-4 py-2.5 min-h-11 rounded-xl text-base border ${
                isCur ? "bg-surface-alt border-primary text-ink font-semibold" : `border-transparent ${isDone ? "text-link" : "text-text-muted"}`
              }`}
            >
              <span className="w-5 flex justify-center" aria-hidden="true">
                {isDone ? (
                  <Check className="w-4 h-4 text-accent-text" strokeWidth={2.25} />
                ) : isCur ? (
                  <ArrowRight className="w-4 h-4 text-accent-text" strokeWidth={2.25} />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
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
              {workspace ? null : <TrackedRequest />}
              <GlassPanel
                as="form"
                className={panel}
                onSubmit={(e: React.FormEvent) => {
                  e.preventDefault();
                  setStep(1);
                }}
              >
                <div className="text-sm text-text-muted">Step 1 of {areas.length + 1}</div>
                <h2 className="m-0 font-display text-[28px] md:text-[38px] leading-[1.15] font-medium text-ink">Tell us about your organisation</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {workspace ? (
                    <Input label="Website address" required inputMode="url" value={org.website} placeholder="https://www.example.com" autoComplete="url" onChange={(e) => setOrg({ ...org, website: e.target.value })} />
                  ) : null}
                  <Input label="Organisation (optional)" value={org.name} placeholder="e.g. City Hospital" maxLength={120} onChange={(e) => setOrg({ ...org, name: e.target.value })} />
                  {workspace ? null : (
                    <>
                      <Input label="Your name (optional)" value={org.person} autoComplete="name" onChange={(e) => setOrg({ ...org, person: e.target.value })} />
                      <Input label="Work email (optional)" type="email" value={org.email} placeholder="to send results to us in one click" autoComplete="email" onChange={(e) => setOrg({ ...org, email: e.target.value })} />
                    </>
                  )}
                  <Select label="Sector" value={org.sector} onChange={(e) => setOrg({ ...org, sector: e.target.value })}>
                    {SECTORS.map((s) => <option key={s}>{s}</option>)}
                  </Select>
                  <Select label="People whose data you hold" value={org.size} onChange={(e) => setOrg({ ...org, size: e.target.value })}>
                    {SIZES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </Select>
                  <Select label="Do you serve children (under 18)?" value={org.kids === "yes" ? "Yes" : "No"} onChange={(e) => setOrg({ ...org, kids: e.target.value === "Yes" ? "yes" : "no" })}>
                    <option>No</option>
                    <option>Yes</option>
                  </Select>
                </div>
                <div>
                  <Button type="submit" size="lg">
                    Start the Assessment <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </Button>
                </div>
              </GlassPanel>
              </div>
            ) : area ? (
              workspace && ends ? (
                <GlassPanel as="form" action={workspace.action} className={panel} data-readiness-submit>
                  <input type="hidden" name="url" value={org.website} />
                  <input type="hidden" name="organisation" value={org.name} />
                  <input type="hidden" name="sector" value={org.sector} />
                  <input type="hidden" name="size" value={org.size} />
                  <input type="hidden" name="kids" value={org.kids} />
                  {areas.flatMap((a) => a.questions.map((_, j) => <input key={questionKey(a, j)} type="hidden" name={questionKey(a, j)} value={answers[questionKey(a, j)] ?? ""} />))}
                  {areaBody}
                </GlassPanel>
              ) : (
                <GlassPanel className={panel}>{areaBody}</GlassPanel>
              )
            ) : (
              <Dashboard org={org} answers={full} onReset={reset} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** What a booking from the dashboard sends with the enquiry: the intake, each answer and the scores. */
function readinessDetails(org: Org, answers: Record<string, string>) {
  const r = scoreAnswers(answers);
  const label = (value: string | undefined) => ANSWERS.find((o) => o.value === value)?.label ?? "";
  return {
    organisation: org.name,
    sector: org.sector,
    peopleData: SIZES.find((s) => s.value === org.size)?.label ?? org.size,
    servesChildren: org.kids === "yes" ? "Yes" : "No",
    overallScore: `${r.overall ?? 0}%`,
    areaScores: Object.fromEntries(r.areas.map((a) => [a.area.name, `${a.score?.percent ?? 0}% (${RAG_NAME[ragOf(a.band)]})`])),
    answers: Object.fromEntries(r.areas.flatMap((a) => a.area.questions.map((q, j) => [`${a.area.name}: ${q}`, label(answers[questionKey(a.area, j)])]))),
  };
}

function Dashboard({ org, answers, onReset }: { org: Org; answers: Record<string, string>; onReset: () => void }) {
  const { openModal } = useInquiryModal();
  const r = scoreAnswers(answers);
  const total = r.overall ?? 0;
  const details = readinessDetails(org, answers);
  const count = (c: Rag) => r.areas.filter((a) => ragOf(a.band) === c).length;
  const red = count("R");
  const amber = count("A");
  const notSure = r.gaps.filter((g) => g.answer === "unsure").length;
  const days = Math.max(0, Math.ceil((DPDPA_DEADLINE.getTime() - Date.now()) / 864e5));
  const weeks = Math.round(3 + red * 1.5 + amber * 0.7);
  const next = total < 40 ? "Assess, then fix and build now" : total < 70 ? "Targeted fix and build" : "Run: monitoring and annual re-assessment";
  const n = Math.ceil(r.gaps.length / 3);
  const phases: [string, Gap[]][] = [
    ["Now (days 1-30)", r.gaps.slice(0, n)],
    ["Next (days 31-60)", r.gaps.slice(n, 2 * n)],
    ["Then (days 61-90)", r.gaps.slice(2 * n)],
  ];
  const tc = RAG_HEX[ragOfScore(total)];
  const kpi = "rounded-2xl p-5 bg-surface-alt flex flex-col items-center justify-center gap-2 text-center";
  const kpiLabel = "text-sm text-text-muted";
  const percent = (a: AreaResult) => a.score?.percent ?? 0;

  return (
    <GlassPanel className={`${panel} gap-10`} aria-live="polite">
      <div className="flex flex-col gap-2">
        <h2 className="m-0 font-display text-[28px] md:text-[38px] font-medium leading-tight text-ink">{org.name.trim() || "Your organisation"}: readiness dashboard</h2>
        <p className="m-0 text-sm text-text-muted">{org.sector} · self-declared answers, to be validated with evidence · not legal advice</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={kpi}>
          <div className="w-24 h-24 rounded-full grid place-items-center" style={{ background: `conic-gradient(${tc} ${total}%, var(--slate-200) 0)` }}>
            <span className="w-[72px] h-[72px] rounded-full bg-slate-50 grid place-items-center font-display text-3xl tabular-nums text-ink" data-score>{total}</span>
          </div>
          <span className={kpiLabel}>Readiness score out of 100</span>
        </div>
        <div className={kpi}>
          <div className="flex gap-2">
            {(["R", "A", "G"] as Rag[]).map((c) => (
              <span key={c} className={`${RAG_BG[c]} text-on-primary font-mono text-lg rounded-lg px-3 py-1 tabular-nums`} aria-label={`${count(c)} ${RAG_NAME[c]}`}>
                {count(c)}
              </span>
            ))}
          </div>
          <span className={kpiLabel}>Areas Red / Amber / Green</span>
        </div>
        <div className={kpi}>
          <span className="font-display text-4xl tabular-nums text-ink">{days}</span>
          <span className={kpiLabel}>days to core duties (13 May 2027)</span>
        </div>
        <div className={kpi}>
          <span className="font-display text-4xl tabular-nums text-ink">~{weeks} wks</span>
          <span className={kpiLabel}>indicative fix effort</span>
        </div>
      </div>

      <div className="border-l-4 border-primary bg-surface-alt rounded-r-2xl p-5 flex flex-col gap-2">
        <div className="font-display text-2xl text-ink">Recommended next step: {next}</div>
        <p className="m-0 text-base text-text-muted">
          {r.gaps.length} gaps found{notSure ? `, ${notSure} marked Not sure (verify with evidence)` : ""}.{" "}
          {org.size === "L"
            ? "With this volume of data you may be named a Significant Data Fiduciary (DPO in India, independent audit, annual DPIA). Confirm with your counsel."
            : "Check whether Significant Data Fiduciary duties could apply as you grow."}
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="m-0 font-display text-2xl font-medium text-ink">Readiness by area</h3>
        {r.areas.map((a) => (
          <div key={a.area.key} className="grid grid-cols-[minmax(0,130px)_1fr_48px] md:grid-cols-[220px_1fr_48px] gap-4 items-center text-base" data-area={a.area.key} data-band={a.band}>
            <span>{a.area.name}</span>
            <div className="h-3 rounded-full bg-slate-200">
              <div className={`h-3 rounded-full ${RAG_BG[ragOf(a.band)]}`} style={{ width: `${percent(a)}%` }}></div>
            </div>
            <span className="font-mono text-sm text-text-muted tabular-nums">{percent(a)}%</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="m-0 font-display text-2xl font-medium text-ink">Top priority gaps</h3>
        {r.gaps.length === 0 ? (
          <p className="m-0 text-base text-text-muted">No gaps found.</p>
        ) : (
          <ul className="list-none m-0 p-0 flex flex-col">
            {r.gaps.slice(0, 8).map((g) => (
              <li key={questionKey(g.area, g.index)} className="py-4 border-t border-rule flex flex-col gap-1 text-base">
                <div>
                  <span className={`${g.answer === "partly" ? RAG_BG.A : RAG_BG.R} text-on-primary text-xs font-semibold rounded-full px-2.5 py-0.5 mr-2 align-middle`}>
                    {g.answer === "partly" ? "Partly" : g.answer === "no" ? "No" : "Not sure"}
                  </span>
                  <b>{g.area.name}:</b> {g.question}
                </div>
                <span className="text-sm text-text-muted">Fix: {g.area.fix}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="m-0 font-display text-2xl font-medium text-ink">Your 90-day roadmap</h3>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          {phases.map(([t, gs]) => {
            const fixes = [...new Set(gs.map((g) => g.area.fix))];
            return (
              <div key={t} className="rounded-2xl p-5 bg-surface-alt flex flex-col gap-2">
                <div className="font-display text-xl text-ink">{t}</div>
                <ul className="m-0 pl-5 list-disc text-base text-text-muted flex flex-col gap-1">
                  {(fixes.length ? fixes : ["Maintain and monitor"]).map((f) => <li key={f}>{f}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <p className="m-0 text-sm text-text-muted">
        Method: Yes 2, Partly 1, No or Not sure 0. Area score = points / max; overall = weighted average of areas. Red under 40, Amber under 70. Effort is illustrative.
      </p>

      <SaveCheck org={org} answers={answers} />

      <SendResults org={org} details={details} />

      <ScanBand variant="card" />

      <div className="flex flex-wrap gap-4">
        <Button variant="secondary" onClick={() => openModal("DPDPA readiness check", details)}>
          Get in Touch
        </Button>
        <Button variant="ghost" onClick={onReset}>Start Again</Button>
      </div>
    </GlassPanel>
  );
}
