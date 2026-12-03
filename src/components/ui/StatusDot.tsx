import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";
import type { Tone } from "./Badge";
import "./ui.css";

export type StatusDotProps = Omit<ComponentPropsWithRef<"span">, "children"> & {
  /** neutral (default, idle), ok, warn, bad, info. */
  tone?: Exclude<Tone, "primary">;
  /** Screen-reader text for the state ("Up", "Degraded"). Omit when a visible label sits beside it. */
  label?: string;
};

/** An 8px status light. Pair it with visible text, or give it a `label`. Server-safe. */
export function StatusDot({ tone = "neutral", label, className, ...rest }: StatusDotProps) {
  return (
    <span className={cx("ui-dot", tone !== "neutral" && `ui-dot--${tone}`, className)} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} {...rest} />
  );
}
