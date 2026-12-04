import type { CSSProperties, ReactNode } from "react";
import { StatusDot as Dot, type StatusDotProps } from "@/components/ui";
import type { Column } from "@/lib/workflow/types";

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
export const kicker: CSSProperties = { font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" };
export const strong: CSSProperties = { font: "600 14px/20px var(--font-sans)", color: "var(--ink)" };
export const row: CSSProperties = { paddingTop: 12, borderTop: "1px solid var(--rule)" };

export const COLUMN_DOT: Record<Column, string> = {
  backlog: "var(--text-muted)",
  todo: "var(--lt-ink)",
  progress: "var(--primary)",
  done: "var(--status-ok)",
};

export type Tone = NonNullable<StatusDotProps["tone"]> | "ink";

export const COLUMN_TONE: Record<Column, Tone> = { backlog: "neutral", todo: "ink", progress: "info", done: "ok" };

export function StatusDot({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="status">
      <Dot tone={tone === "ink" ? "neutral" : tone} className={tone === "ink" ? "dot--ink" : undefined} />
      {children}
    </span>
  );
}
