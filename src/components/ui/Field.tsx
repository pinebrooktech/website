import { useId } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

/** What a control inside a Field needs to be labelled, described and flagged. */
export type FieldControlProps = { id: string; "aria-describedby"?: string; "aria-invalid"?: true };

export type FieldProps = {
  label: ReactNode;
  /** Help under the control. */
  hint?: ReactNode;
  /** An error message. It replaces the hint and marks the control invalid. */
  error?: ReactNode;
  /** Defaults to a generated id. */
  id?: string;
  className?: string;
  /** The control, or a function that receives the props to spread on it. */
  children: ReactNode | ((control: FieldControlProps) => ReactNode);
};

/** Label, control, hint and error, wired together (for, aria-describedby, aria-invalid). Server-safe. */
export function Field({ label, hint, error, id, className, children }: FieldProps) {
  const auto = useId();
  const base = id ?? auto;
  const noteId = error || hint ? `${base}-note` : undefined;
  const control: FieldControlProps = { id: base, ...(noteId ? { "aria-describedby": noteId } : {}), ...(error ? { "aria-invalid": true as const } : {}) };
  return (
    <div className={cx("ui-field", className)}>
      <label className="ui-field__label" htmlFor={base}>{label}</label>
      {typeof children === "function" ? children(control) : children}
      {error ? <p className="ui-field__error" id={noteId} role="alert">{error}</p> : hint ? <p className="ui-field__hint" id={noteId}>{hint}</p> : null}
    </div>
  );
}

/** The label, hint and error props shared by Input, Textarea and Select. With a label they wrap themselves in a Field. */
export type WithField = { label?: ReactNode; hint?: ReactNode; error?: ReactNode; fieldClassName?: string };

export function wrapField(props: WithField & { id?: string }, render: (control: Partial<FieldControlProps>) => ReactNode) {
  if (props.label === undefined) {
    return render({ ...(props.id ? { id: props.id } : {}), ...(props.error ? { "aria-invalid": true as const } : {}) });
  }
  return (
    <Field label={props.label} hint={props.hint} error={props.error} id={props.id} className={props.fieldClassName}>
      {(control) => render(control)}
    </Field>
  );
}

export type NativeProps<T extends "input" | "textarea" | "select"> = Omit<ComponentPropsWithRef<T>, "size"> & WithField & { size?: "md" | "lg" };
