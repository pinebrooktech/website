"use client";

import { useEffect, useState } from "react";
import { Checkbox, Chip, GlassPanel, SectionHeading } from "../ui";
import { Hero, HeroLede, wrap } from "./ui";

/*
  The DPO tab follows the approved design. The other three roles were drafted in the same
  shape and are pending compliance review (#25). The page is noindex.
*/

export const roles = [
  {
    key: "dpo",
    tab: "DPO and privacy",
    noun: "a DPO",
    items: [
      { t: "Own the data map", d: "Know what is held, why, and where it goes." },
      { t: "Answer rights requests", d: "Make sure each one is handled and logged." },
      { t: "Lead on breaches", d: "Run the response and the notifications." },
      { t: "Be the point of contact", d: "For people, the Board and leadership." },
      { t: "Keep it current", d: "Review as systems and rules change." },
    ],
    checklist: ["List your main systems", "Find your current notices", "Name a breach contact", "Run the readiness check"],
  },
  {
    key: "legal",
    tab: "Compliance and legal",
    noun: "compliance and legal",
    items: [
      { t: "Read the duties against your practice", d: "Turn the Act and the Rules into a list you can test." },
      { t: "Own notice and consent wording", d: "Plain, specific, and in the languages your customers use." },
      { t: "Review contracts", d: "Processor terms, data sharing and breach notice clauses." },
      { t: "Handle sector overlap", d: "Note where other rules cover the same data." },
      { t: "Keep records", d: "Evidence that controls work, ready for the Board." },
    ],
    checklist: ["List the laws that apply to your data", "Collect your current notices and consent text", "Review your main processor contracts", "Agree who approves changes"],
  },
  {
    key: "it",
    tab: "IT and security",
    noun: "IT and security",
    items: [
      { t: "Know where data sits", d: "Systems, databases, backups and logs." },
      { t: "Secure it", d: "Access limits, encryption and monitoring." },
      { t: "Build deletion that works", d: "Including backups and copies." },
      { t: "Detect and report incidents", d: "Alerts, triage and a clear hand-off to the DPO." },
      { t: "Manage vendor access", d: "Who connects, and with what rights." },
    ],
    checklist: ["List systems that hold personal data", "Check who can access each one", "Test that a deletion reaches backups", "Confirm how incidents reach the DPO"],
  },
  {
    key: "product",
    tab: "Product and engineering",
    noun: "product and engineering",
    items: [
      { t: "Design consent into the product", d: "A notice and a choice at the point of collection." },
      { t: "Collect less", d: "Only the data a feature needs." },
      { t: "Build rights requests in", d: "See, correct and erase from the account page." },
      { t: "Set retention", d: "A limit per data type, enforced in code." },
      { t: "Review changes", d: "Check new features for new uses of data." },
    ],
    checklist: ["List the data each feature collects", "Find where consent is asked today", "Check a deletion request end to end", "Add a privacy check to feature reviews"],
  },
] as const;

type RoleKey = (typeof roles)[number]["key"];

const terms = ["Data Fiduciary", "Data Principal", "Consent Manager", "Significant Data Fiduciary"];

export function RoleExplorer() {
  const [role, setRole] = useState<RoleKey>("dpo");
  const [done, setDone] = useState<Record<string, boolean>>({});

  // Allow links such as /dpdpa/professionals?role=it to preselect a tab.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("role");
    if (q && roles.some((r) => r.key === q)) setRole(q as RoleKey);
  }, []);

  const cur = roles.find((r) => r.key === role)!;

  const onKey = (e: React.KeyboardEvent, i: number) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? roles.length - 1 : (i + (e.key === "ArrowRight" ? 1 : roles.length - 1)) % roles.length;
    setRole(roles[next].key);
    (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <>
      <Hero title="DPDPA for" em="the people doing the work">
        <HeroLede>Plain guides for each role that carries the Act day to day: what you own, what to do first, and the terms you will hear.</HeroLede>
      </Hero>

      <section className="px-(--band-x) pb-16 md:pb-24">
        <div className={`${wrap} flex flex-col gap-12`}>
          <div role="tablist" aria-label="Role" className="flex flex-wrap border-b border-edge">
            {roles.map((r, i) => {
              const on = r.key === role;
              return (
                <button
                  key={r.key}
                  id={`tab-${r.key}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls="role-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setRole(r.key)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`ui-focusable -mb-px min-h-11 cursor-pointer px-6 py-5 text-xl border-b-[3px] transition-colors ${
                    on ? "border-primary text-ink font-medium" : "border-transparent text-text-muted hover:text-ink"
                  }`}
                >
                  {r.tab}
                </button>
              );
            })}
          </div>

          <div id="role-panel" role="tabpanel" aria-labelledby={`tab-${role}`} className="flex flex-wrap gap-12 lg:gap-16 items-start">
            <div className="flex-[1_1_480px] min-w-0">
              <h2 className={`m-0 font-display font-medium text-[28px] md:text-[34px] leading-[1.1] pb-4 text-ink border-b-2 border-ink`}>
                Your top 5 responsibilities as {cur.noun}
              </h2>
              <ol className="list-none m-0 p-0">
                {cur.items.map((it, i) => (
                  <li key={it.t} className="flex items-baseline gap-6 py-6 border-b border-rule">
                    <span className="font-display text-[34px] leading-none text-accent-text w-8 shrink-0 tabular-nums" aria-hidden="true">{i + 1}</span>
                    <div className="min-w-0">
                      <h3 className="m-0 font-display text-[26px] font-medium leading-[1.1] text-ink">{it.t}</h3>
                      <p className="m-0 mt-1 text-base text-text-muted">{it.d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex-[1_1_340px] min-w-0 flex flex-col gap-8">
              <GlassPanel className="flex flex-col gap-5">
                <SectionHeading as="h2" size="sub" title="Day-one checklist" />
                <ul className="list-none m-0 p-0 flex flex-col">
                  {cur.checklist.map((c) => {
                    const k = `${cur.key}:${c}`;
                    return (
                      <li key={k}>
                        <Checkbox
                          label={<span className={done[k] ? "line-through text-text-muted" : ""}>{c}</span>}
                          checked={!!done[k]}
                          onChange={(e) => setDone((d) => ({ ...d, [k]: e.target.checked }))}
                        />
                      </li>
                    );
                  })}
                </ul>
              </GlassPanel>
              <div className="flex flex-col gap-4">
                <SectionHeading as="h2" size="sub" title="Key terms" />
                <ul className="list-none m-0 p-0 flex flex-wrap gap-3">
                  {terms.map((t) => (
                    <li key={t}>
                      <Chip href="/dpdpa/resources">{t}</Chip>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
