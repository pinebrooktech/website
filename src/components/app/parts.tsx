import type { CSSProperties, ReactNode } from "react";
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
