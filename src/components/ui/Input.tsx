import { cx } from "./cx";
import { wrapField, type NativeProps } from "./Field";
import "./ui.css";

export function Input({ label, hint, error, fieldClassName, size = "md", className, id, ...rest }: NativeProps<"input">) {
  return wrapField({ label, hint, error, fieldClassName, id }, (control) => (
    <input className={cx("ui-input", size === "lg" && "ui-input--lg", className)} {...control} {...rest} />
  ));
}
