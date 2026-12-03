"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "./cx";
import "./ui.css";

export type DialogProps = {
  open: boolean;
  /** Called on Esc, on the close button and on a click outside. The dialog stays open until the parent sets `open` to false. */
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons, right-aligned under the content. */
  actions?: ReactNode;
  /** Accessible name of the close button. */
  closeLabel?: string;
  className?: string;
  children?: ReactNode;
};

/**
 * A modal dialog on the native <dialog> element, always light glass. showModal() gives the focus trap, the inert page behind it and Esc;
 * `:root:has(dialog[open])` in ui.css locks page scroll; focus goes back to what opened it on close.
 */
export function Dialog({ open, onClose, title, description, actions, closeLabel = "Close", className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const uid = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Leaving the page or unmounting while open still hands focus back.
  useEffect(() => () => opener.current?.focus?.(), []);

  return (
    <dialog
      ref={ref}
      className={cx("ui-dialog", className)}
      data-theme="light"
      aria-labelledby={`${uid}-title`}
      aria-describedby={description ? `${uid}-desc` : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={() => opener.current?.focus?.()}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="ui-dialog__body">
        <button type="button" className="ui-dialog__close" aria-label={closeLabel} onClick={onClose}>
          <span aria-hidden="true">&times;</span>
        </button>
        <h2 className="ui-dialog__title" id={`${uid}-title`}>{title}</h2>
        {description ? <p className="ui-dialog__desc" id={`${uid}-desc`}>{description}</p> : null}
        {children}
        {actions ? <div className="ui-dialog__actions">{actions}</div> : null}
      </div>
    </dialog>
  );
}
