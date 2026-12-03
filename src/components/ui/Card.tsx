import type { ComponentPropsWithRef, ElementType } from "react";
import { cx } from "./cx";
import "./ui.css";

export type CardProps<T extends ElementType = "div"> = {
  /** The element to render: div, section, article, li, a. */
  as?: T;
  /** Inner padding: none, md (24px) or lg (32px). */
  padding?: "none" | "md" | "lg";
  /** Lifts a little on hover. Use it when the whole card is a link. */
  interactive?: boolean;
} & Omit<ComponentPropsWithRef<T>, "as">;

/** A liquid-glass surface: translucent, blurred, lit at the edge, radius 16px. Server-safe. */
export function Card<T extends ElementType = "div">({ as, padding = "md", interactive, className, ...rest }: CardProps<T>) {
  const Tag: ElementType = as ?? "div";
  return <Tag className={cx("ui-card", padding !== "none" && `ui-card--pad-${padding}`, interactive && "ui-card--interactive", className)} {...rest} />;
}

/** The same glass at radius 24px with more padding: for panels that hold a whole task or a section. */
export function GlassPanel<T extends ElementType = "div">({ padding = "lg", className, ...rest }: CardProps<T>) {
  return <Card padding={padding} className={cx("ui-card--panel", className)} {...(rest as object)} />;
}
