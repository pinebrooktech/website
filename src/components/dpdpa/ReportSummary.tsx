import type { CSSProperties } from "react";
import { ASSESSED_LABEL, countResults, pointsLabel, type DomainPoints, type Result, type Snapshot } from "@/lib/dpdpa/uttaracare-reports";

const STATS: { key: Result; label: string }[] = [
  { key: "compliant", label: "Compliant" },
  { key: "notCompliant", label: "Not compliant" },
  { key: "notEvident", label: "Not evident" },
  { key: "discuss", label: "To discuss" },
  { key: "notApplicable", label: "Not applicable" },
];

function stateOf({ earned, weight }: DomainPoints) {
  if (earned === null) return "na";
  if (earned === 0) return "none";
  return earned === weight ? "full" : "part";
}

export function ReportSummary({ snapshot }: { snapshot: Snapshot }) {
  const counts = countResults(snapshot.key);
  return (
    <article className={`rc-card rc-card--${snapshot.key}`} aria-label={`${snapshot.label} report`}>
      <p className="rc-card__when">{snapshot.label} · Assessed {ASSESSED_LABEL}</p>
      <div className="rc-card__score">
        <span className="rc-card__num">{snapshot.score}</span>
        <span className="rc-card__of">out of 100</span>
        <span className="rc-card__band">{snapshot.band}</span>
      </div>
      <div className="rc-bar" aria-hidden="true">
        <i style={{ "--w": `${snapshot.score}%` } as CSSProperties}></i>
      </div>
      <ul className="rc-counts">
        {STATS.map((stat) => (
          <li key={stat.key}>
            <b>{counts[stat.key]}</b>
            {stat.label}
          </li>
        ))}
      </ul>
      <ul className="rc-domains">
        {snapshot.domains.map((domain) => (
          <li key={domain.name}>
            <span>{domain.name}</span>
            <span data-state={stateOf(domain)}>{pointsLabel(domain)}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
