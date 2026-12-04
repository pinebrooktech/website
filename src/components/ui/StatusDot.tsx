import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";
import type { Tone } from "./Badge";
import "./ui.css";

export type StatusDotProps = Omit<ComponentPropsWithRef<"span">, "children"> & {
  tone?: Exclude<Tone, "primary">;
  label?: string;
};

export function StatusDot({ tone = "neutral", label, className, ...rest }: StatusDotProps) {
  return (
    <span className={cx("ui-dot", tone !== "neutral" && `ui-dot--${tone}`, className)} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} {...rest} />
  );
}
