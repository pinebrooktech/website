"use client";

import { useActionState, useEffect, useState } from "react";
import { Button, Toast } from "@/components/ui";
import { isValidEmailAddress } from "@/lib/email-address";
import { codeStep, type CodeState } from "./actions";
import { CODE_LENGTH, CodeBoxes } from "./CodeBoxes";

function checkEmail(input: HTMLInputElement) {
  const value = input.value.trim().toLowerCase();
  input.setCustomValidity(!value || isValidEmailAddress(value) ? "" : "Enter a valid email address, such as name@example.com.");
}

export function EmailCodeForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState<CodeState, FormData>(codeStep, { step: "email" });
  const [code, setCode] = useState("");
  const [sentNotice, setSentNotice] = useState(false);

  useEffect(() => {
    if (state.step === "code" && !state.error) setSentNotice(true);
  }, [state]);

  return (
    <>
      <form action={action} className="signin__form">
        {callbackUrl ? <input type="hidden" name="callbackUrl" value={callbackUrl} /> : null}
        {state.step === "email" ? (
          <>
            <label className="field signin__label">
              Email
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                onInput={(event) => checkEmail(event.currentTarget)}
                placeholder="name@example.com"
                defaultValue={state.email}
                className="signin__input"
              />
            </label>
            <Button view="app" type="submit" name="intent" value="send" variant="primary" size="lg" disabled={pending}>
              Receive Mail OTP
            </Button>
          </>
        ) : (
          <>
            <p role="status" className="signin__status">
              {state.message ?? `Enter the OTP sent to ${state.email}.`}
            </p>
            <input type="hidden" name="email" value={state.email} />
            <label className="field signin__label">
              OTP
              <CodeBoxes value={code} onChange={setCode} resetKey={state} />
            </label>
            <Button view="app" type="submit" name="intent" value="verify" size="lg" disabled={pending || code.length < CODE_LENGTH}>
              Sign In
            </Button>
            <div className="signin__links">
              <Button view="app" type="submit" name="intent" value="send" variant="ghost" formNoValidate disabled={pending}>
                Resend OTP
              </Button>
              <Button view="app" type="submit" name="intent" value="restart" variant="ghost" formNoValidate disabled={pending}>
                Use a Different Email
              </Button>
            </div>
          </>
        )}
        {state.error ? (
          <p role="alert" className="notice notice--bad">
            {state.error}
          </p>
        ) : null}
      </form>
    <div className="toast-host no-print">
      <Toast open={sentNotice} onClose={() => setSentNotice(false)} tone="ok" duration={6000}>
        Check your email for the one-time code.
      </Toast>
    </div>
    </>
  );
}
