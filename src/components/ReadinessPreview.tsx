import type { CSSProperties } from "react";
import { appPath } from "@/lib/paths";
import "./ReadinessPreview.css";

const SITE = "yourwebsite.in";
const SCORE = 82;
const START = 60;
const TICKS = Array.from({ length: SCORE - START + 1 }, (_, i) => START + i);
const AREAS = [
  { name: "Notice", tone: "ok" },
  { name: "Consent", tone: "warn" },
  { name: "Rights", tone: "ok" },
  { name: "Security", tone: "ok" },
  { name: "Children", tone: "bad" },
] as const;

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const SCAN = appPath("/dpdpa");

export function Preview() {
  return (
    <div className="preview">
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
          <input className="preview__input" type="text" name="site" placeholder={SITE} aria-label="Website address" autoComplete="off" autoCapitalize="none" spellCheck={false} inputMode="url" required />
        </span>
        <button className="preview__go" type="submit">
          Scan
        </button>
      </form>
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
              strokeDashoffset={CIRCUMFERENCE * (1 - SCORE / 100)}
              transform="rotate(-90 50 50)"
            />
          </svg>
          <span className="preview__num">
            <strong>
              <span className="preview__reel">
                {TICKS.map((tick) => (
                  <span key={tick}>{tick}</span>
                ))}
              </span>
            </strong>
            <small>/ 100</small>
          </span>
        </div>
        <ul className="preview__rows">
          {AREAS.map((area, index) => (
            <li key={area.name} data-tone={area.tone} style={{ "--i": index } as CSSProperties}>
              <span className="preview__dot" />
              <span className="preview__name">{area.name}</span>
              <span className="preview__bar-fill">
                <span />
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="preview__foot" aria-hidden="true">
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
