import type { ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

export type SectionHeadingProps = {
  /** The heading element. Use h1 once per page. */
  as?: "h1" | "h2" | "h3";
  /** display: the 84/96px page title. section: 44 to 60px. sub: 30px. Defaults to display for h1, section for h2, sub for h3. */
  size?: "display" | "section" | "sub";
  title: ReactNode;
  /** The one accent phrase. Newsreader italic on the website, the accent colour alone in the workspace. */
  accent?: ReactNode;
  /** A short paragraph under the heading. */
  lead?: ReactNode;
  /** Small mono label above the heading. */
  eyebrow?: ReactNode;
  align?: "start" | "center";
  className?: string;
};

/** Eyebrow, heading with one accent phrase, and lead. Server-safe. */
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
