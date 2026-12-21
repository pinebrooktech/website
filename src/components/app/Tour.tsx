"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { appPath } from "@/lib/paths";
import { finishTour } from "./tour-actions";

type Step = { target?: string; title: string; body: string };

export const GUIDE_EVENT = "pb-guide";
export const GUIDE_TARGET = "guide";

const STEPS: Step[] = [
  { title: "Welcome to PineBrook Accounts", body: "This short guide shows where each part of the workspace is. Skip it at any time, and replay it from Guide in the sidebar." },
  { target: appPath("/home"), title: "Home", body: "Your own latest work, and what needs attention first." },
  { target: appPath("/workflow"), title: "Workflow", body: "The shared delivery board. Drag cards between columns, or use Move to." },
  { target: appPath("/dpdpa"), title: "Web Scanner", body: "Scan a website against the DPDP Act, then download its gap report or work through its action plan." },
  { target: appPath("/readiness"), title: "Readiness Check", body: "Answer the DPDPA readiness questions to see what needs work in each area." },
  { target: appPath("/assessments"), title: "Assessments", body: "Assessments PineBrook runs for your organisation appear here once they are shared with you." },
  { target: appPath("/packs"), title: "Packs", body: "Start free with the readiness check and a website scan, then pick the pack that fits." },
  { target: appPath("/learn"), title: "About the DPDPA", body: "Plain answers, the terms you will hear and where the law is published." },
  { target: appPath("/organisations"), title: "Organisations", body: "Client organisations, their plan, and the email domain that signs their people in as their customers." },
  { target: appPath("/queries"), title: "Queries", body: "Every form lands here. Open one to reply, set its status and add team notes." },
  { target: appPath("/services"), title: "Services", body: "Request any of PineBrook's services, or share a requirement that is not listed." },
  { target: appPath("/members"), title: "People and access", body: "Add people with a role, change roles, and suspend or reinstate accounts." },
  { target: appPath("/audit"), title: "Audit log", body: "Every sign-in and change, filterable and downloadable as CSV." },
  { target: appPath("/settings"), title: "Settings", body: "Turn modules on or off for each role." },
  { target: GUIDE_TARGET, title: "Guide", body: "Replay this guide from here whenever you need it." },
];

const NARROW = "(max-width: 720px)";
const POINTER = "M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z";

const targetOf = (target: string) => document.querySelector<HTMLElement>(`[data-tour="${target}"]`);

const visibleSteps = () => STEPS.filter((step) => !step.target || targetOf(step.target));

export function Tour({ auto }: { auto: boolean }) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [index, setIndex] = useState(0);
  const [box, setBox] = useState<DOMRect | null>(null);
  const [place, setPlace] = useState<{ left: number; top: number } | null>(null);
  const [finished, setFinished] = useState(!auto);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const firstRun = useRef(auto);

  useEffect(() => {
    if (auto) {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setSteps(visibleSteps());
    }
    const replay = () => {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setSteps(visibleSteps());
      setIndex(0);
      setFinished(false);
    };
    window.addEventListener(GUIDE_EVENT, replay);
    return () => window.removeEventListener(GUIDE_EVENT, replay);
  }, [auto]);

  const last = steps.length - 1;
  const step = steps[index];

  useEffect(() => {
    const target = step?.target;
    if (!target) {
      setBox(null);
      return;
    }
    const el = targetOf(target);
    el?.scrollIntoView({ block: "nearest" });
    let frame = 0;
    const measure = () => {
      const rect = targetOf(target)?.getBoundingClientRect();
      setBox(rect && rect.width > 0 && rect.height > 0 ? rect : null);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, { capture: true });
    };
  }, [step]);

  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card || !box || window.matchMedia(NARROW).matches) {
      setPlace(null);
      return;
    }
    const left = Math.min(box.right + 24, window.innerWidth - card.offsetWidth - 16);
    const top = Math.min(Math.max(16, box.top + box.height / 2 - card.offsetHeight / 2), window.innerHeight - card.offsetHeight - 16);
    setPlace({ left, top });
  }, [box, index]);

  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true });
  }, [index, steps.length]);

  const finish = async () => {
    try {
      if (firstRun.current) {
        firstRun.current = false;
        await finishTour();
      }
    } finally {
      setFinished(true);
      returnFocus.current?.focus?.({ preventScroll: true });
    }
  };
  const next = () => (index === last ? void finish() : setIndex((i) => Math.min(i + 1, last)));
  const prev = () => setIndex((i) => Math.max(i - 1, 0));

  useEffect(() => {
    if (finished || !step) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") void finish();
      else if (event.key === "ArrowRight") next();
      else if (event.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (finished || !step) return null;

  return (
    <>
      <div className={box ? "tour__block" : "tour__block tour__block--veil"} />
      {box ? (
        <>
          <div
            className="tour__hole"
            style={{ left: box.left - 6, top: box.top - 6, width: box.width + 12, height: box.height + 12 }}
          />
          {place ? (
            <svg className="tour__pointer" viewBox="0 0 24 24" aria-hidden style={{ left: box.right + 3, top: box.bottom + 2 }}>
              <path d={POINTER} />
            </svg>
          ) : null}
        </>
      ) : null}
      <div
        ref={cardRef}
        className="tour__card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        style={place ? { left: place.left, top: place.top, transform: "none" } : undefined}
      >
        <p className="tour__count">
          Step {index + 1} of {steps.length}
        </p>
        <h2 id="tour-title" className="tour__title">
          {step.title}
        </h2>
        <p id="tour-body" className="tour__body">
          {step.body}
        </p>
        <div className="tour__actions">
          <Button view="app" variant="ghost" size="md" onClick={() => void finish()}>
            Skip
          </Button>
          <div className="tour__nav">
            <Button view="app" variant="outline" size="md" onClick={prev} disabled={index === 0}>
              Prev
            </Button>
            <Button ref={nextRef} view="app" variant="primary" size="md" onClick={next}>
              {index === last ? "Finish" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
