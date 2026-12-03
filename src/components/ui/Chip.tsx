import Link from "next/link";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

type Common = { selected?: boolean; icon?: ReactNode };
type AsButton = Common & ComponentPropsWithRef<"button"> & { href?: undefined };
type AsLink = Common & Omit<ComponentPropsWithRef<"a">, "href"> & { href: string };
export type ChipProps = AsButton | AsLink;

/** One shape for sector chips, role cards and filters: a pill that is a link (with href) or a toggle button. Server-safe. */
export function Chip(props: ChipProps) {
  const { selected, icon, className, children, ...rest } = props;
  const cls = cx("ui-chip", className);
  const content = (<>{icon ? <span aria-hidden="true" style={{ display: "inline-flex" }}>{icon}</span> : null}{children}</>);
  if (rest.href !== undefined) {
    const { href, ...anchor } = rest as AsLink;
    const current = selected ? { "aria-current": "true" as const } : {};
    return href.startsWith("/") && !href.startsWith("//")
      ? <Link href={href} className={cls} {...current} {...(anchor as object)}>{content}</Link>
      : <a href={href} className={cls} {...current} {...anchor}>{content}</a>;
  }
  const { type = "button", ...button } = rest as Omit<AsButton, "href">;
  return <button type={type} className={cls} aria-pressed={selected === undefined ? undefined : selected} {...button}>{content}</button>;
}
