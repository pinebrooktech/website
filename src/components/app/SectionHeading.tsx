import type { ReactNode } from "react";

type Props = {
  title: ReactNode;
  accent?: ReactNode;
  lead?: ReactNode;
  align?: "start" | "center";
  as?: "h1" | "h2" | "h3";
};

export function SectionHeading({ title, accent, lead, align = "start", as: Tag = "h2" }: Props) {
  return (
    <div className={align === "center" ? "pb-heading pb-heading--center" : "pb-heading"}>
      <Tag className="pb-heading__title">
        {title}
        {accent ? (
          <>
            {" "}
            <span className="pb-heading__accent">{accent}</span>
          </>
        ) : null}
      </Tag>
      {lead ? <p className="pb-heading__lead">{lead}</p> : null}
    </div>
  );
}
