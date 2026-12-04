import type { ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

export type SectionHeadingProps = {
  as?: "h1" | "h2" | "h3";
  size?: "display" | "section" | "sub";
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  eyebrow?: ReactNode;
  align?: "start" | "center";
  className?: string;
};

export function SectionHeading({ as: Tag = "h2", size, title, accent, lead, eyebrow, align = "start", className }: SectionHeadingProps) {
  const scale = size ?? (Tag === "h1" ? "display" : Tag === "h3" ? "sub" : "section");
  return (
    <div className={cx("ui-heading", align === "center" && "ui-heading--center", className)}>
      {eyebrow ? <p className="ui-heading__eyebrow">{eyebrow}</p> : null}
      <Tag className={cx("ui-heading__title", `ui-heading__title--${scale}`)}>
        {title}
        {accent ? <> <em className="ui-heading__accent">{accent}</em></> : null}
      </Tag>
      {lead ? <p className="ui-heading__lead">{lead}</p> : null}
    </div>
  );
}
