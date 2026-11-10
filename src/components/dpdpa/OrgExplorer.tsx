"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Band, Hero, HeroLede, card } from "./ui";

/*
  Mid-market content follows the approved design. Startup and large enterprise content was
  drafted in the same shape and is pending compliance review (#25). The page is noindex.
*/

export const sizes = [
  {
    key: "startup",
    label: "Startups and MSMEs",
    applyTitle: "What applies to startups and MSMEs",
    applies: ["Clear notice and consent for each purpose", "A way for people to exercise their rights", "Reasonable security safeguards", "Breach notice to the Board and affected people", "Contracts that bind your processors"],
    start: [
      { t: "Map your data", d: "Start with what you collect from users and staff." },
      { t: "Publish a clear notice", d: "Say what you collect and why, in plain words." },
      { t: "Name a breach contact", d: "Know who acts and who is told." },
    ],
  },
  {
    key: "mid",
    label: "Mid-market",
    applyTitle: "What applies to mid-market teams",
    applies: ["Clear notice and consent for each purpose", "A way for people to exercise their rights", "Reasonable security safeguards", "Breach notice to the Board and affected people", "Contracts that bind your processors"],
    start: [
      { t: "Map your data", d: "You can't fix what you can't see." },
      { t: "Fix consent", d: "Notices and choices in your main journeys." },
      { t: "Review vendors", d: "Your processors carry your risk." },
    ],
  },
  {
    key: "large",
    label: "Large enterprises",
    applyTitle: "What applies to large enterprises",
    applies: ["Clear notice and consent for each purpose", "A way for people to exercise their rights", "Reasonable security safeguards", "Breach notice to the Board and affected people", "Contracts that bind your processors", "Extra duties if you are named a Significant Data Fiduciary"],
    start: [
      { t: "Scope the programme", d: "Agree owners across business units." },
      { t: "Build into main systems", d: "Start with the journeys that hold the most data." },
      { t: "Set up governance", d: "Reviews, audits and reporting on a schedule." },
    ],
  },
] as const;

type SizeKey = (typeof sizes)[number]["key"];

export function OrgExplorer() {
  const [size, setSize] = useState<SizeKey>("mid");

  // Allow links such as /dpdpa/organisations?size=large to preselect a size.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("size");
    if (q && sizes.some((s) => s.key === q)) setSize(q as SizeKey);
  }, []);

  const cur = sizes.find((s) => s.key === size)!;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (i + (e.key === "ArrowRight" ? 1 : sizes.length - 1)) % sizes.length;
    setSize(sizes[next].key);
    (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <>
      <Hero title="What DPDPA asks of" em="an organisation your size">
        <HeroLede>Every organisation that handles digital personal data has the same core duties. Size changes how much work it takes, and the largest data holders carry extra duties.</HeroLede>
        <div role="radiogroup" aria-label="Organisation size" className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-[1000px]">
          {sizes.map((s, i) => {
            const on = s.key === size;
            return (
              <button
                key={s.key}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => setSize(s.key)}
                onKeyDown={(e) => onKey(e, i)}
                className={`text-left px-6 py-5 rounded-xl border text-xl transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0066D6] ${
                  on ? "bg-[#e6effc] border-[#0066D6]" : "bg-white border-[#d9e2f1] hover:border-[#8697be]"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </Hero>

      <Band tone="alt">
        <div className="flex flex-wrap gap-12 lg:gap-16 items-start" aria-live="polite">
          <div className="flex-[1_1_420px] min-w-0 flex flex-col gap-5">
            <h2 className="m-0 font-display font-medium text-[28px] md:text-[34px] leading-[1.1] pb-4 border-b-2 border-[#0b1326]">{cur.applyTitle}</h2>
            <ul className="list-none m-0 p-0 flex flex-col">
              {cur.applies.map((a) => (
                <li key={a} className="flex items-center gap-4 py-3.5 border-b border-[#d9e2f1] text-base">
                  <Check className="w-4 h-4 shrink-0 text-[#0066D6]" strokeWidth={2.25} aria-hidden="true" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-[1_1_420px] min-w-0 flex flex-col gap-5">
            <h2 className="m-0 font-display font-medium text-[28px] md:text-[34px] leading-[1.1] pb-4">Where teams your size usually start</h2>
            <ol className="list-none m-0 p-0 flex flex-col gap-4">
              {cur.start.map((st, i) => (
                <li key={st.t} className={`${card} px-6 py-5`}>
                  <div className="font-display text-[26px] font-medium leading-tight">
                    <span className="text-[#0066D6]">{i === 0 ? "First." : "Then."}</span> {st.t}
                  </div>
                  <p className="m-0 mt-1 text-base text-[#374662]">{st.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Band>
    </>
  );
}
