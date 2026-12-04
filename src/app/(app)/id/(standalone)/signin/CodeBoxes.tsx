"use client";

import { useEffect, useRef, type ClipboardEvent } from "react";

export const CODE_LENGTH = 6;

const digitsOf = (text: string) => text.replace(/\D/g, "").slice(0, CODE_LENGTH);

export function CodeBoxes({
  value,
  onChange,
  resetKey,
}: {
  value: string;
  onChange: (value: string) => void;
  resetKey?: unknown;
}) {
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onChange("");
    input.current?.focus();
  }, [resetKey]);

  function paste(event: ClipboardEvent<HTMLInputElement>) {
    const text = event.clipboardData.getData("text");
    event.preventDefault();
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
