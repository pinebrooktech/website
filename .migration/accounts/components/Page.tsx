import type { ReactNode } from "react";
import { lastRefusal } from "@/lib/session";

/** The frame every workspace screen sits in: a sticky header with the title, its accent word and the screen's actions, and an optional lead below. */
export function Page({
  title,
  accent,
  lead,
  actions,
  children,
  className,
}: {
  title: string;
  accent?: string;
  lead?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <main className={className ? `page ${className}` : "page"} data-theme="light">
      {/* The header sticks to the top while the page scrolls, so its actions are never out of reach. The lead sits below it and scrolls away. */}
      <header className="page-head">
        <h1 className="page-title">
          {title} {accent ? <span style={{ color: "var(--accent-text)" }}>{accent}</span> : null}
        </h1>
        {actions ? <div className="page-actions">{actions}</div> : null}
      </header>
      {lead ? <div className="page-lead">{lead}</div> : null}
      {children}
    </main>
  );
}

/** Shown in place of a screen the person's role does not include, or one whose module is turned off. */
export function Denied({ title, accent }: { title: string; accent?: string }) {
  const lead = lastRefusal().moduleOff
    ? "This part of PineBrook Accounts is turned off for your role. If you need it, email it@pinebrooktechnologies.com."
    : "Your role does not include this screen. If you need it, ask an admin or email it@pinebrooktechnologies.com.";
  return <Page title={title} accent={accent} lead={lead} />;
}

/** A one-line result from a form, carried in the URL after a redirect. */
export function Flash({ saved, error }: { saved?: string; error?: string }) {
  if (error)
    return (
      <p role="alert" className="notice notice--bad">
        {error}
      </p>
    );
  if (saved)
    return (
      <p role="status" className="notice notice--ok">
        {saved}
      </p>
    );
  return null;
}
