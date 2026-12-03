import { cx } from "./cx";
import { wrapField, type NativeProps } from "./Field";
import "./ui.css";

/** A native <select> (so the menu is the platform's own) in the Input style. Pass <option>s as children. Server-safe. */
export function Select({ label, hint, error, fieldClassName, size = "md", className, id, children, ...rest }: NativeProps<"select">) {
  return wrapField({ label, hint, error, fieldClassName, id }, (control) => (
    <span className="ui-select">
      <select className={cx("ui-input", size === "lg" && "ui-input--lg", className)} {...control} {...rest}>{children}</select>
    </span>
  ));
}
