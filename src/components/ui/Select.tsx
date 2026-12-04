import { cx } from "./cx";
import { wrapField, type NativeProps } from "./Field";
import "./ui.css";

export function Select({ label, hint, error, fieldClassName, size = "md", className, id, children, ...rest }: NativeProps<"select">) {
  return wrapField({ label, hint, error, fieldClassName, id }, (control) => (
    <span className="ui-select">
      <select className={cx("ui-input", size === "lg" && "ui-input--lg", className)} {...control} {...rest}>{children}</select>
    </span>
  ));
}
