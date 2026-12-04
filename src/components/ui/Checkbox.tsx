import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

export type CheckboxProps = Omit<ComponentPropsWithRef<"input">, "type" | "children"> & {
  label: ReactNode;
};

export function Checkbox({ label, className, ...rest }: CheckboxProps) {
  return (
    <label className={cx("ui-check", className)}>
      <input type="checkbox" {...rest} />
      <span className="ui-check__box" aria-hidden="true" />
      <span>{label}</span>
    </label>
  );
}
