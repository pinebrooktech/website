"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "./Button";
import { StatusDot, type StatusDotProps } from "./StatusDot";
import { cx } from "./cx";
import "./ui.css";

export type ToastProps = {
  open: boolean;
  onClose: () => void;
  /** Adds a status light; "bad" announces assertively. */
  tone?: StatusDotProps["tone"];
  /** Milliseconds before it closes itself. 0 keeps it until dismissed. The timer waits while the pointer or focus is on the toast. */
  duration?: number;
  /** One optional action, for example "Refresh". */
  action?: { label: string; onClick?: () => void; href?: string };
  /** Accessible name of the dismiss button. */
  dismissLabel?: string;
  className?: string;
  children: ReactNode;
};

/** A transient message in light glass, bottom centre. One look for the website's notices and the workspace's "new version" toast. */
export function Toast({ open, onClose, tone, duration = 6000, action, dismissLabel = "Dismiss", className, children }: ToastProps) {
  const [held, setHeld] = useState(false);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });
  useEffect(() => {
    if (!open || held || duration <= 0) return;
    const timer = setTimeout(() => onCloseRef.current(), duration);
    return () => clearTimeout(timer);
  }, [open, held, duration]);

  if (!open) return null;
  return (
    <div
      className={cx("ui-toast", className)}
      data-theme="light"
      role={tone === "bad" ? "alert" : "status"}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {tone ? <StatusDot tone={tone} /> : null}
      <span className="ui-toast__text">{children}</span>
      {action ? (action.href ? <Button size="md" href={action.href}>{action.label}</Button> : <Button size="md" onClick={action.onClick}>{action.label}</Button>) : null}
      <button type="button" className="ui-toast__close" aria-label={dismissLabel} onClick={onClose}>
        <span aria-hidden="true">&times;</span>
      </button>
    </div>
  );
}
