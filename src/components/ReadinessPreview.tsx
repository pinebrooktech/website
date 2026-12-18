"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties } from "react";
import { appPath } from "@/lib/paths";
import "./ReadinessPreview.css";

const SITE = "yourwebsite.in";
const SCORE = 92;
const INITIAL = 68;
const START = 60;
const TICKS: (string | number)[] = ["–", ...Array.from({ length: SCORE - START + 1 }, (_, i) => START + i)];
const AREAS = [
  { name: "Notice", tone: "ok", fill: 0.92 },
  { name: "Consent", tone: "warn", fill: 0.58 },
  { name: "Rights", tone: "ok", fill: 0.92 },
  { name: "Security", tone: "ok", fill: 0.92 },
  { name: "Children", tone: "bad", fill: 0.24 },
] as const;

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SCAN = appPath("/dpdpa");
const REDUCED = "(prefers-reduced-motion: reduce)";
const MARK_READY = `if(!matchMedia("${REDUCED}").matches){document.currentScript.parentElement.setAttribute("data-js","")}`;

export function Preview() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = ref.current;
    if (!card || matchMedia(REDUCED).matches) return;
    card.setAttribute("data-js", "");
    if (!("IntersectionObserver" in window)) {
      card.setAttribute("data-run", "");
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        card.removeAttribute("data-run");
        if (entry.isIntersecting) {
          void card.offsetWidth;
          card.setAttribute("data-run", "");
        }
      },
      { threshold: 0.6 },
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="preview" ref={ref}>
      <script dangerouslySetInnerHTML={{ __html: MARK_READY }} />
      <form className="preview__bar" action={SCAN} method="get">
        <span className="preview__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="preview__url">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <span className="preview__field">
            <input className="preview__input" type="text" name="site" placeholder=" " aria-label="Website address" autoComplete="off" autoCapitalize="none" spellCheck={false} inputMode="url" required />
            <span className="preview__typed" aria-hidden="true">
              {SITE}
            </span>
          </span>
        </span>
        <button className="preview__go" type="submit">
          <span className="preview__go-idle">Scan</span>
          <span className="preview__go-busy" aria-hidden="true">
            ···
          </span>
        </button>
      </form>
      <p className="preview__note">
        Handled as per our{" "}
        <Link href="/privacy" target="_blank" rel="noopener noreferrer">
          Privacy Policy
        </Link>
        .
      </p>
      <p className="preview__title">
        Your <span>DPDPA</span> Compliance Score
      </p>
      <div className="preview__body" aria-hidden="true">
        <div className="preview__score">
          <svg viewBox="0 0 100 100" width="132" height="132">
            <circle cx="50" cy="50" r={RADIUS} className="preview__track" />
            <circle
              cx="50"
              cy="50"
              r={RADIUS}
              className="preview__arc"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - INITIAL / 100)}
              transform="rotate(-90 50 50)"
            />
            <circle
              cx="50"
              cy="50"
              r={RADIUS}
              className="preview__gain-arc"
              strokeDasharray={`${(CIRCUMFERENCE * (SCORE - INITIAL)) / 100} ${CIRCUMFERENCE * 2}`}
              strokeDashoffset={-CIRCUMFERENCE * (INITIAL / 100)}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <span className="preview__num">
            <strong>
              <span className="preview__reel">
                {TICKS.map((tick, index) => (
                  <span key={index}>{tick}</span>
                ))}
              </span>
            </strong>
            <small>/ 100</small>
          </span>
          <span className="preview__done" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12 5 5L20 7" />
            </svg>
          </span>
        </div>
        <ul className="preview__rows">
          {AREAS.map((area, index) => (
            <li key={area.name} data-tone={area.tone} style={{ "--i": index, "--r": area.fill } as CSSProperties}>
              <span className="preview__dot" />
              <span className="preview__name">{area.name}</span>
              <span className="preview__bar-fill">
                <span />
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="preview__ask" aria-hidden="true">
        <span>Implement readiness?</span>
        <span className="preview__yes">Yes</span>
      </div>
      <div className="preview__foot" aria-hidden="true">
        <span className="preview__gain">+{SCORE - INITIAL} pts</span>
        <span className="preview__chip">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12 5 5L20 7" />
          </svg>
          Report ready
        </span>
        <span className="preview__chip preview__chip--ghost">Get it fixed</span>
      </div>
    </div>
  );
}
