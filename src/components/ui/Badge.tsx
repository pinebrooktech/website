import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";
import "./ui.css";

export type Tone = "neutral" | "primary" | "ok" | "warn" | "bad" | "info";

export type BadgeProps = ComponentPropsWithRef<"span"> & {
  tone?: Tone;
};

export function Badge({ tone = "neutral", className, ...rest }: BadgeProps) {
  return <span className={cx("ui-badge", tone !== "neutral" && `ui-badge--${tone}`, className)} {...rest} />;
}
