import type { ComponentPropsWithRef } from "react";
import { cx } from "./cx";
import "./ui.css";

export type BandProps = ComponentPropsWithRef<"section"> & {
  /** light: the slate page. alt: the slightly darker band. dark: smoked glass, for the home hero and the closing call-to-action only (D6). */
  tone?: "light" | "alt" | "dark";
  /** Keep the content to the 1200px column. Default true. */
  contained?: boolean;
};

/** A full-width section of the website with the shared vertical rhythm. The dark tone scopes the dark tokens to everything inside it. Server-safe. */
export function Band({ tone = "light", contained = true, className, children, ...rest }: BandProps) {
  return (
    <section className={cx("ui-band", tone === "alt" && "ui-band--alt", tone === "dark" && "ui-band--dark", className)} data-theme={tone === "dark" ? "dark" : "light"} {...rest}>
      {contained ? <div className="ui-band__wrap">{children}</div> : children}
    </section>
  );
}
