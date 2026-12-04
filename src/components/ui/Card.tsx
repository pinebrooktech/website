import type { ComponentPropsWithRef, ElementType } from "react";
import { cx } from "./cx";
import "./ui.css";

export type CardProps<T extends ElementType = "div"> = {
  as?: T;
  padding?: "none" | "md" | "lg";
  interactive?: boolean;
} & Omit<ComponentPropsWithRef<T>, "as">;

export function Card<T extends ElementType = "div">({ as, padding = "md", interactive, className, ...rest }: CardProps<T>) {
  const Tag: ElementType = as ?? "div";
  return <Tag className={cx("ui-card", padding !== "none" && `ui-card--pad-${padding}`, interactive && "ui-card--interactive", className)} {...rest} />;
}

export function GlassPanel<T extends ElementType = "div">({ padding = "lg", className, ...rest }: CardProps<T>) {
  return <Card padding={padding} className={cx("ui-card--panel", className)} {...(rest as object)} />;
}
