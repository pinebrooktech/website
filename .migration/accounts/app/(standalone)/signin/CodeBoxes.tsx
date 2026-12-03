"use client";

import { useEffect, useRef, type ClipboardEvent } from "react";

export const CODE_LENGTH = 6;

/** Digits only, at most six. */
const digitsOf = (text: string) => text.replace(/\D/g, "").slice(0, CODE_LENGTH);

/**
 * Six boxes for the emailed code. The boxes are drawing only: one real input sits over them, so typing, deleting,
 * paste, drag-and-drop, a phone's "from messages" suggestion and a password manager all work as they do in any field.
 * Anything that is not a digit is dropped and the value never passes six digits.
 */
export function CodeBoxes({
  value,
  onChange,
  resetKey,
}: {
  value: string;
  onChange: (value: string) => void;
  /** When this changes (a new result from the server) the boxes empty and take focus again. */
  resetKey?: unknown;
}) {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Runs on a new result only, not when the parent re-renders with a new onChange.
    onChange("");
    input.current?.focus();
  }, [resetKey]);

  function paste(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text");
    event.preventDefault();
    // A pasted email line such as "Your code is 123 456" or "123-456": take the first six digits that sit together
    // rather than every digit in the text.
    const run = text.match(/\d(?:[\s-]?\d){5}/)?.[0];
    onChange(digitsOf(run ?? text));
  }

  const active = Math.min(value.length, CODE_LENGTH - 1);

  return (
    <span className="code-boxes">
      {Array.from({ length: CODE_LENGTH }, (_, i) => (
        <span
          key={i}
          className="code-boxes__cell"
          aria-hidden="true"
          data-filled={i < value.length}
          data-active={i === active}
        >
          {value[i] ?? ""}
        </span>
      ))}
      <input
        ref={input}
        className="code-boxes__input"
        name="code"
        value={value}
        required
        autoFocus
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        spellCheck={false}
        aria-label="Sign-in code, six digits"
        onChange={(event) => onChange(digitsOf(event.target.value))}
        onPaste={paste}
        // The caret always sits after the last digit, as the boxes show.
        onSelect={(event) => {
          const end = event.currentTarget.value.length;
          if (event.currentTarget.selectionStart !== end || event.currentTarget.selectionEnd !== end) {
            event.currentTarget.setSelectionRange(end, end);
          }
        }}
      />
    </span>
  );
}
