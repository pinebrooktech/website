import { cx } from "./cx";
import { wrapField, type NativeProps } from "./Field";
import "./ui.css";

export function Textarea({ label, hint, error, fieldClassName, size = "md", className, id, ...rest }: NativeProps<"textarea">) {
  return wrapField({ label, hint, error, fieldClassName, id }, (control) => (
    <textarea className={cx("ui-input", size === "lg" && "ui-input--lg", className)} {...control} {...rest} />
  ));
}
