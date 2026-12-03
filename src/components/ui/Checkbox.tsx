import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

export type CheckboxProps = Omit<ComponentPropsWithRef<"input">, "type" | "children"> & {
  /** The visible label; the whole row is the 44px target. */
  label: ReactNode;
};

/** A real checkbox, drawn with tokens. Works uncontrolled in a plain form post. Server-safe. */
export function Checkbox({ label, className, ...rest }: CheckboxProps) {
  return (
    <label className={cx("ui-check", className)}>
      <input type="checkbox" {...rest} />
      <span className="ui-check__box" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
