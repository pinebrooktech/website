import type { ReactNode } from "react";

export function Stat({ value, label }: { value: ReactNode; label: ReactNode }) {
  return (
    <div className="pb-stat">
      <div className="pb-stat__value">{value}</div>
      <div className="pb-stat__label">{label}</div>
    </div>
  );
}
