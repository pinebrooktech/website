"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { useInquiryModal } from "../../contexts/InquiryModalContext";

const CATS = [
  { name: "Data discovery", fix: "Build a data map of systems, purposes and vendors." },
  { name: "Consent", fix: "Rewrite notices and add a choice per purpose." },
  { name: "Rights requests", fix: "Set up one route to see, correct or erase data." },
  { name: "Security", fix: "Review access, encryption and your breach plan." },
  { name: "Vendors", fix: "Put data terms into every processor contract." },
];

const QS = [
  { c: 0, text: "Do you keep a record of what personal data you collect, and why?" },
  { c: 0, text: "Do you know every system and vendor that stores personal data?" },
  { c: 1, text: "Do your notices say, in plain words, why you collect each item?" },
  { c: 1, text: "Can people give or withdraw consent for each purpose separately?" },
  { c: 2, text: "Can a person ask to see, correct or erase their data?" },
  { c: 2, text: "Do you track each request until it is closed?" },
  { c: 3, text: "Is access to personal data limited and logged?" },
  { c: 3, text: "Do you have a written plan for a data breach?" },
  { c: 4, text: "Do your vendor contracts cover how they handle your data?" },
  { c: 4, text: "Do you review vendors that hold personal data at least yearly?" },
];

const OPTS = ["Yes, fully", "Partly", "No, not yet"];
const TIERS = ["Nascent", "Developing", "Defensible"];

export function ReadinessCheck() {
  const { openModal } = useInquiryModal();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const done = idx >= QS.length;
  const cur = QS[Math.min(idx, QS.length - 1)];
  const scores = CATS.map((_, ci) =>
    QS.reduce((s, q, qi) => s + (q.c === ci ? answers[qi] ?? 0 : 0), 0)
  );
  const total = scores.reduce((a, b) => a + b, 0);
  const tier = total < 8 ? 0 : total < 15 ? 1 : 2;
  const gaps = CATS.map((c, ci) => ({ ...c, s: scores[ci] }))
    .sort((a, b) => a.s - b.s)
    .slice(0, 3);

  const pick = (i: number) => {
    const a = answers.slice();
    a[idx] = 2 - i;
    setAnswers(a);
    setIdx(idx + 1);
  };

  return (
    <div className="flex flex-wrap gap-10 items-start">
      {/* Area rail */}
      <div className="flex-[1_1_220px] flex flex-col gap-1" role="list" aria-label="Areas">

        {CATS.map((c, ci) => {
          const lastQ = QS.reduce((m, q, qi) => (q.c === ci ? qi : m), 0);
          const isDone = idx > lastQ;
          const isCur = !done && cur.c === ci;
          return (
            <div
              key={c.name}
              role="listitem"
              aria-current={isCur ? "step" : undefined}
              className={`flex gap-3 items-center px-4 py-3 rounded-[10px] text-[17px] border ${
                isCur
                  ? "bg-[#ffffff] border-[#0066D6] text-[#0b1326] font-semibold"
                  : `border-transparent ${isDone ? "text-[#0a55ad]" : "text-[#374662]"}`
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
              <span>{c.name}</span>
            </div>
          );
        })}
      </div>

      {/* Question / result card */}
      <div className="flex-[3_1_520px] min-w-0">
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div
              key={`q-${idx}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="bg-[#ffffff] border border-[#bfcee9] rounded-3xl p-6 md:p-10 flex flex-col gap-7"
            >
              <div className="flex justify-between gap-4 font-mono text-sm text-[#566485]">
                <span>QUESTION {idx + 1} OF {QS.length}</span>
                <span>{CATS[cur.c].name.toUpperCase()}</span>
              </div>
              <div
                className="h-1.5 rounded-full bg-[#dde6f4]"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={QS.length}
                aria-valuenow={idx}
                aria-label="Progress"
              >
                <div
                  className="h-1.5 rounded-full bg-[#0066D6] transition-[width] duration-300"
                  style={{ width: `${(idx / QS.length) * 100}%` }}
                ></div>
              </div>
              <h3 className="m-0 font-display text-[28px] md:text-[38px] leading-[1.15] font-medium text-[#0b1326]">
                {cur.text}
              </h3>
              <div className="flex flex-col gap-3">
                {OPTS.map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => pick(i)}
                    className="text-left text-lg text-[#0b1326] bg-[#ffffff] border border-[#bfcee9] rounded-[14px] px-6 py-5 cursor-pointer transition-colors hover:border-[#0066D6] hover:bg-[#eff5fd] focus-visible:outline-2 focus-visible:outline-[#0066D6] focus-visible:outline-offset-2"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => setIdx(Math.max(0, idx - 1))}
                  disabled={idx === 0}
                  className="font-semibold text-[17px] text-[#0a55ad] bg-transparent border border-[#bfcee9] px-6 py-4 rounded-[10px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Back
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="bg-[#ffffff] border border-[#bfcee9] rounded-3xl p-6 md:p-10 flex flex-col gap-8"
              aria-live="polite"
            >
              <h3 className="m-0 font-display text-[28px] font-medium leading-tight text-[#0b1326]">Your result</h3>
              <div className="flex flex-wrap items-center gap-3">
                {TIERS.map((n, i) => (
                  <div
                    key={n}
                    className={`font-display rounded-[14px] px-6 py-3 ${
                      i === tier
                        ? "text-[32px] md:text-[44px] bg-[#0b1326] text-[#ffffff]"
                        : "text-2xl border border-[#bfcee9] text-[#566485]"
                    }`}
                  >
                    {n}
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-3.5">
                {CATS.map((c, ci) => (
                  <div key={c.name} className="grid grid-cols-[minmax(0,140px)_1fr_48px] md:grid-cols-[200px_1fr_48px] gap-4 items-center text-base text-[#0b1326]">
                    <span>{c.name}</span>
                    <div className="h-3 rounded-full bg-[#dde6f4]">
                      <div className="h-3 rounded-full bg-[#0066D6]" style={{ width: `${(scores[ci] / 4) * 100}%` }}></div>
                    </div>
                    <span className="font-mono text-sm text-[#566485]">{scores[ci]}/4</span>
                  </div>
                ))}
              </div>
              <h3 className="m-0 font-display text-[28px] font-medium leading-tight text-[#0b1326]">Your top gaps</h3>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
                {gaps.map((g) => (
                  <div key={g.name} className="border border-[#bfcee9] rounded-2xl p-6 bg-[#f8fafd]">
                    <div className="font-display text-2xl text-[#0b1326]">{g.name}</div>
                    <div className="text-[17px] text-[#374662]">{g.fix}</div>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={openModal}
                  className="inline-flex items-center gap-3 bg-[#0066D6] hover:bg-[#0a55ad] text-white font-semibold text-lg px-7 py-[18px] rounded-[10px] cursor-pointer transition-colors"
                >
                  Book a findings walkthrough <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIdx(0);
                    setAnswers([]);
                  }}
                  className="font-semibold text-[17px] text-[#0a55ad] bg-transparent border border-[#bfcee9] px-6 py-4 rounded-[10px] cursor-pointer"
                >
                  Start again
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
