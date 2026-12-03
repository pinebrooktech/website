import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";
import "./ui.css";

export type Tone = "neutral" | "primary" | "ok" | "warn" | "bad" | "info";

export type BadgeProps = ComponentPropsWithRef<"span"> & {
  /** neutral (default), primary, ok, warn, bad, info. */
  tone?: Tone;
};

/** A small pill for a status or a count. Text always carries the meaning; colour is the second cue. Server-safe. */
export function Badge({ tone = "neutral", className, ...rest }: BadgeProps) {
  return <span className={cx("ui-badge", tone !== "neutral" && `ui-badge--${tone}`, className)} {...rest} />;
}
