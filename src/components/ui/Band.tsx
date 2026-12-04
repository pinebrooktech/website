import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";
import "./ui.css";

export type BandProps = ComponentPropsWithRef<"section"> & {
  tone?: "light" | "alt" | "dark";
  contained?: boolean;
};

export function Band({ tone = "light", contained = true, className, children, ...rest }: BandProps) {
  return (
    <section className={cx("ui-band", tone === "alt" && "ui-band--alt", tone === "dark" && "ui-band--dark", className)} data-theme={tone === "dark" ? "dark" : "light"} {...rest}>
      {contained ? <div className="ui-band__wrap">{children}</div> : children}
    </section>
  );
}
