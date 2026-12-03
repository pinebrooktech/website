import type { ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

export type SegmentedOption = { value: string; label: ReactNode; disabled?: boolean };

export type SegmentedProps = {
  /** Required: the radios share it, and it is what a form post sends. */
  name: string;
  options: SegmentedOption[];
  /** Accessible name of the group. */
  label: string;
  /** Uncontrolled starting value. */
  defaultValue?: string;
  /** Controlled value; pair it with onChange. */
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
};

/** A row of exclusive choices built from native radios: arrow keys, forms and no-JavaScript all work. Server-safe unless you pass onChange from a client component. */
export function Segmented({ name, options, label, defaultValue, value, onChange, className }: SegmentedProps) {
  return (
    <fieldset className={cx("ui-seg", className)}>
      <legend className="ui-visually-hidden">{label}</legend>
      {options.map((o) => (
        <label key={o.value}>
          <input
            type="radio"
            name={name}
            value={o.value}
            disabled={o.disabled}
            {...(value !== undefined ? { checked: value === o.value, onChange: () => onChange?.(o.value) } : { defaultChecked: defaultValue === o.value, onChange: onChange ? () => onChange(o.value) : undefined })}
          />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
