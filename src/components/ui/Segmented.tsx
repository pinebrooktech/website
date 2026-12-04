import type { ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

export type SegmentedOption = { value: string; label: ReactNode; disabled?: boolean };

export type SegmentedProps = {
  name: string;
  options: SegmentedOption[];
  label: string;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
};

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
