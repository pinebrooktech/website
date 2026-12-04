"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { ANSWERS, SECTORS, SIZES, areasFor, questionKey } from "@/lib/dpdpa/readiness";
import { Button, Chip, GlassPanel, Input, Select } from "../ui";
import { SaveCheck } from "./SaveCheck";
import { TrackedRequest } from "./SendResults";

/*
  The DPDPA readiness form, one component for the public page and the workspace. The areas, questions, weights and the
  scoring are not here: they are lib/services/catalogue.ts and lib/dpdpa/readiness.ts (decision D8). The public page
  never shows a result: when the last question is answered, the check is handed to the workspace (SaveCheck), which
  shows it there after sign-in. In the workspace the last step posts the answers to the server action it is given,
  which stores the check and shows it.
*/

type Kids = "yes" | "no";
type Org = { name: string; website: string; sector: string; size: string; kids: Kids };

/** A server action that takes the finished form. The workspace passes startReadinessCheck. */
export type WorkspaceMode = { action: (form: FormData) => void | Promise<void> };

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
  const [org, setOrg] = useState<Org>({ name: "", website: "", sector: SECTORS[0], size: "S", kids: "no" });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  // step 0 is the intake; 1..areas.length are areas; past that the check is finished and handed to the workspace.
  const [step, setStep] = useState(0);

  const areas = areasFor({ kids: org.kids });
  const last = areas.length;
  const done = step > last;
  const area = step >= 1 && !done ? areas[step - 1] : null;
  const areaComplete = area ? area.questions.every((_, j) => answers[questionKey(area, j)] !== undefined) : true;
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

  const areaBody = area ? (
    <>
      <div className="flex justify-between gap-4 text-sm text-text-muted">
        <span>Step {step + 1} of {areas.length + 1}</span>
        <span>{area.name}</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-200" role="progressbar" aria-valuemin={0} aria-valuemax={areas.length} aria-valuenow={step - 1} aria-label="Progress">
        <div className="h-1.5 rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${((step - 1) / areas.length) * 100}%` }}></div>
      </div>
      <h3 className="m-0 font-display text-[28px] md:text-[38px] leading-[1.15] font-medium text-ink">{area.name}</h3>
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
            {step === last ? "See My Result" : "Next"} <ArrowRight className="w-5 h-5" aria-hidden="true" />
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
                <h3 className="m-0 font-display text-[28px] md:text-[38px] leading-[1.15] font-medium text-ink">Tell us about your organisation</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {workspace ? (
                    <Input label="Website address" required inputMode="url" value={org.website} placeholder="https://www.example.com" autoComplete="url" onChange={(e) => setOrg({ ...org, website: e.target.value })} />
                  ) : null}
                  <Input label="Organisation (optional)" value={org.name} placeholder="e.g. City Hospital" maxLength={120} onChange={(e) => setOrg({ ...org, name: e.target.value })} />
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
            ) : workspace ? null : (
              <SaveCheck org={org} answers={answers} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
