import { cx } from "./cx";
import { wrapField, type NativeProps } from "./Field";
import "./ui.css";

/** Text input in the pressed (inset) style, radius 8px, 40 or 48px tall. Give it `label` to get a Field around it. Server-safe. */
export function Input({ label, hint, error, fieldClassName, size = "md", className, id, ...rest }: NativeProps<"input">) {
  return wrapField({ label, hint, error, fieldClassName, id }, (control) => (
    <input className={cx("ui-input", size === "lg" && "ui-input--lg", className)} {...control} {...rest} />
  ));
}
