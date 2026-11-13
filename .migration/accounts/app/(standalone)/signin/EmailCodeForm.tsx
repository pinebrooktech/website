"use client";

import { useActionState } from "react";
import { Button } from "@/components/Button";
import { codeStep, type CodeState } from "./actions";

const input = {
  width: "100%",
  minHeight: 48,
  padding: "0 16px",
  background: "var(--surface-raised)",
  border: "1px solid var(--edge)",
  borderRadius: "var(--radius-lg)",
  color: "var(--ink)",
  font: "var(--text-body)",
} as const;
const fieldLabel = { display: "flex", flexDirection: "column", gap: 8, font: "var(--text-button)", color: "var(--text)" } as const;

export function EmailCodeForm({ divider = true }: { divider?: boolean }) {
  const [state, action, pending] = useActionState<CodeState, FormData>(codeStep, { step: "email" });

  return (
    <form action={action} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div aria-hidden="true" style={{ display: divider ? "flex" : "none", alignItems: "center", gap: 12 }}>
        <span style={{ flexGrow: 1, height: 1, background: "var(--rule)" }} />
        <span
          style={{
            font: "500 12px/16px var(--font-sans)",
            letterSpacing: "0.05em",
            textTransform: "uppercase",
            color: "var(--text-muted)",
          }}
        >
          Or with a code
        </span>
        <span style={{ flexGrow: 1, height: 1, background: "var(--rule)" }} />
      </div>
      {state.step === "email" ? (
        <>
          <label className="field" style={fieldLabel}>
            Work email
            <input name="email" type="email" required autoComplete="email" defaultValue={state.email} style={input} />
          </label>
          <Button type="submit" name="intent" value="send" variant="outline" size="lg" disabled={pending}>
            Email Me a Code
          </Button>
        </>
      ) : (
        <>
          <p role="status" style={{ margin: 0, font: "var(--text-body-sm)", color: "var(--text-muted)" }}>
            {state.message ?? `Enter the code sent to ${state.email}.`}
          </p>
          <input type="hidden" name="email" value={state.email} />
          <label className="field" style={fieldLabel}>
            Sign-in code
            <input
              name="code"
              required
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]{6,7}"
              maxLength={7}
              style={{ ...input, font: "500 20px/24px var(--font-mono)", letterSpacing: "0.2em" }}
            />
          </label>
          <Button type="submit" name="intent" value="verify" size="lg" disabled={pending}>
            Sign In
          </Button>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8 }}>
            <Button type="submit" name="intent" value="send" variant="ghost" formNoValidate disabled={pending} style={{ padding: 0 }}>
              Send a New Code
            </Button>
            <Button type="submit" name="intent" value="restart" variant="ghost" formNoValidate disabled={pending} style={{ padding: 0 }}>
              Use a Different Email
            </Button>
          </div>
        </>
      )}
      {state.error ? (
        <p
          role="alert"
          style={{
            margin: 0,
            font: "var(--text-body-sm)",
            color: "var(--white)",
            background: "var(--danger)",
            padding: "12px 16px",
            borderRadius: "var(--radius-xl)",
          }}
        >
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
