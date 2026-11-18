import { card, cardSelected, h2, muted, row } from "@/components/parts";
import { AREAS } from "@/lib/dpdpa/types";

/** The seven areas a full report covers, with their usual number of controls. */
export function Covers() {
  return (
    <section style={card} aria-labelledby="covers">
      <h2 id="covers" style={h2}>
        What the report covers
      </h2>
      {AREAS.map((area) => (
        <div key={area.key} style={{ display: "flex", justifyContent: "space-between", gap: 12, ...row }}>
          <span style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>{area.name}</span>
          <span style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
            {area.checks} {area.checks === 1 ? "control" : "controls"}
          </span>
        </div>
      ))}
    </section>
  );
}

/** A side card of short lines, each above a rule. */
export function Notes({ id, title, lines, selected = false }: { id: string; title: string; lines: React.ReactNode[]; selected?: boolean }) {
  return (
    <section style={selected ? cardSelected : card} aria-labelledby={id}>
      <h2 id={id} style={h2}>
        {title}
      </h2>
      {lines.map((line, index) => (
        <span key={index} style={{ ...row, font: "var(--text-body-sm)", color: "var(--ink)" }}>
          {line}
        </span>
      ))}
    </section>
  );
}

export const kicker = { font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" } as const;
export const strong = { font: "600 14px/20px var(--font-sans)", color: "var(--ink)" } as const;
export { muted };
