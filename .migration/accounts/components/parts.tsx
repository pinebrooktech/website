import type { CSSProperties, ReactNode } from "react";
import type { Bar, Tone } from "@/lib/uptime/view";
import type { Column } from "@/lib/workflow/types";

export const card: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 16,
  padding: 24,
  background: "var(--surface-raised)",
  border: "1px solid transparent",
  borderRadius: "var(--radius-2xl)",
  boxShadow: "var(--shadow-glass)",
  WebkitBackdropFilter: "var(--glass-filter)",
  backdropFilter: "var(--glass-filter)",
};
export const cardSelected: CSSProperties = { ...card, border: "1.5px solid var(--primary)" };
export const cardHead: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 12,
};
export const h2: CSSProperties = { margin: 0, font: "var(--text-h4)", color: "var(--ink)" };
export const label: CSSProperties = {
  font: "var(--text-label)",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
  color: "var(--text-muted)",
};
export const mono: CSSProperties = { font: "500 13px/20px var(--font-mono)", color: "var(--ink)" };
export const muted: CSSProperties = { font: "var(--text-body-sm)", color: "var(--text-muted)" };
/** A small mono line above or under a title: an address, a date, an organisation. */
export const kicker: CSSProperties = { font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" };
/** The bold line of a row. */
export const strong: CSSProperties = { font: "600 14px/20px var(--font-sans)", color: "var(--ink)" };
export const row: CSSProperties = { paddingTop: 12, borderTop: "1px solid var(--rule)" };

const DOT: Record<Tone, string> = {
  ok: "var(--status-ok)",
  warn: "var(--status-warn)",
  bad: "var(--danger)",
  off: "var(--text-muted)",
};

/** A workflow column's colour, shown as its dot. */
export const COLUMN_DOT: Record<Column, string> = {
  backlog: "var(--text-muted)",
  todo: "var(--lt-ink)",
  progress: "var(--primary)",
  done: "var(--status-ok)",
};

/** The signature for anything live: a small dot in the state's colour, then the word. */
export function StatusDot({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        font: "500 13px/20px var(--font-sans)",
        color: "var(--ink)",
        whiteSpace: "nowrap",
      }}
    >
      <span aria-hidden="true" style={{ width: 8, height: 8, flexShrink: 0, borderRadius: "var(--radius-full)", background: color }} />
      {children}
    </span>
  );
}

export function Status({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <StatusDot color={DOT[tone]}>{children}</StatusDot>;
}

export function UptimeBars({ bars, label: ariaLabel }: { bars: Bar[]; label: string }) {
  return (
    <div role="img" aria-label={ariaLabel} style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 28 }}>
      {bars.map((bar, index) => (
        <span
          key={index}
          title={bar.label}
          style={{ flex: "1 1 0", minWidth: 2, height: bar.height, borderRadius: 2, background: bar.color }}
        />
      ))}
    </div>
  );
}

export function Timeline({ events }: { events: { t: number; when: string; text: string }[] }) {
  return events.map((event) => (
    <div key={`${event.t}-${event.text}`} style={{ display: "flex", gap: 12, ...row }}>
      <span style={{ flexShrink: 0, width: 52, font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{event.when}</span>
      <span style={{ minWidth: 0, font: "var(--text-body-sm)", color: "var(--text)" }}>{event.text}</span>
    </div>
  ));
}
