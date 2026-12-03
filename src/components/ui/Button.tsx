import Link from "next/link";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

type Common = {
  /** primary: the raised blue key. secondary: a neumorphic key. ghost: a text link. Title Case labels; at most one primary per section. */
  variant?: "primary" | "secondary" | "ghost";
  /** md is 40px tall (44px on a touch screen), lg is 48px. */
  size?: "md" | "lg";
  /** Leading icon. Decorative: the label carries the meaning. */
  icon?: ReactNode;
};
type AsButton = Common & Omit<ComponentPropsWithRef<"button">, "color"> & { href?: undefined };
type AsLink = Common & Omit<ComponentPropsWithRef<"a">, "color" | "href"> & { href: string; disabled?: boolean };
export type ButtonProps = AsButton | AsLink;

const internal = (href: string) => href.startsWith("/") && !href.startsWith("//");

/** One button for the whole product. With `href` it renders a link (next/link for a path on this site, a plain <a> otherwise). Server-safe. */
export function Button(props: ButtonProps) {
  const { variant = "primary", size = "md", icon, className, children, ...rest } = props;
  const cls = cx("ui-btn", `ui-btn--${variant}`, `ui-btn--${size}`, className);
  const content = (
    <>
      {icon ? <span className="ui-btn__icon" aria-hidden="true">{icon}</span> : null}
      {children}
    </>
  );
  if (rest.href !== undefined) {
    const { href, disabled, ...anchor } = rest as AsLink;
    const a11y = disabled ? { "aria-disabled": true as const, tabIndex: -1 } : {};
    if (internal(href)) {
      return <Link href={href} className={cls} {...a11y} {...(anchor as object)}>{content}</Link>;
    }
    return <a href={href} className={cls} {...a11y} {...anchor}>{content}</a>;
  }
  const { type = "button", ...button } = rest as Omit<AsButton, "href">;
  return <button type={type} className={cls} {...button}>{content}</button>;
}
