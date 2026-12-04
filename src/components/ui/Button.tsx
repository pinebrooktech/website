import Link from "next/link";
import type { ComponentPropsWithRef, MouseEvent, ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

type View = "site" | "app";
type Variant = "primary" | "secondary" | "ghost" | "outline" | "cta";
type Size = "md" | "lg";

type Common = {
  view?: View;
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: boolean;
};
type AsButton = Common & Omit<ComponentPropsWithRef<"button">, "color"> & { href?: undefined };
type AsLink = Common & Omit<ComponentPropsWithRef<"a">, "color" | "href"> & { href: string; disabled?: boolean };
export type ButtonProps = AsButton | AsLink;

const CLASS = { site: "ui-btn", app: "pb-btn" } as const;
const ICON_CLASS = { site: "ui-btn__icon", app: "pb-btn__icon" } as const;
const SITE_VARIANT = { primary: "primary", cta: "primary", secondary: "secondary", outline: "secondary", ghost: "ghost" } as const;
const APP_VARIANT = { primary: "primary", cta: "cta", secondary: "outline", outline: "outline", ghost: "ghost" } as const;

const internal = (href: string) => href.startsWith("/") && !href.startsWith("//");

function ArrowRight() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

export function Button(props: ButtonProps) {
  const { view = "site", variant = "primary", size = "md", icon, iconRight, className, children, ...rest } = props;
  const base = CLASS[view];
  const variantName = view === "app" ? APP_VARIANT[variant] : SITE_VARIANT[variant];
  const cls = cx(base, `${base}--${variantName}`, `${base}--${size}`, className);
  const content = (
    <>
      {icon ? <span className={ICON_CLASS[view]} aria-hidden="true">{icon}</span> : null}
      {children}
      {iconRight ? <span className={ICON_CLASS[view]}><ArrowRight /></span> : null}
    </>
  );
  if (rest.href !== undefined) {
    const { href, disabled, onClick, ...anchor } = rest as AsLink;
    const guard = disabled
      ? { "aria-disabled": true as const, tabIndex: -1, onClick: (e: MouseEvent<HTMLAnchorElement>) => e.preventDefault() }
      : { onClick };
    if (internal(href)) {
      return <Link href={href} className={cls} {...guard} {...(anchor as object)}>{content}</Link>;
    }
    return <a href={href} className={cls} {...guard} {...anchor}>{content}</a>;
  }
  const { type = "button", ...button } = rest as Omit<AsButton, "href">;
  return <button type={type} className={cls} {...button}>{content}</button>;
}
