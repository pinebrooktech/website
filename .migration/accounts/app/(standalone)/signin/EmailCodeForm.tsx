"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/Button";
import { codeStep, type CodeState } from "./actions";
import { CODE_LENGTH, CodeBoxes } from "./CodeBoxes";

export function EmailCodeForm() {
  const [state, action, pending] = useActionState<CodeState, FormData>(codeStep, { step: "email" });
  const [code, setCode] = useState("");

  return (
    <form action={action} className="signin__form">
      {state.step === "email" ? (
        <>
          <label className="field signin__label">
            Work email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="name@pinebrooktechnologies.com"
              defaultValue={state.email}
              className="signin__input"
            />
          </label>
          <Button type="submit" name="intent" value="send" variant="primary" size="lg" disabled={pending}>
            Email Me a Code
          </Button>
        </>
      ) : (
        <>
          <p role="status" className="signin__status">
            {state.message ?? `Enter the code sent to ${state.email}.`}
          </p>
          <input type="hidden" name="email" value={state.email} />
          <label className="field signin__label">
            Sign-in code
            <CodeBoxes value={code} onChange={setCode} resetKey={state} />
          </label>
          <Button type="submit" name="intent" value="verify" size="lg" disabled={pending || code.length < CODE_LENGTH}>
            Sign In
          </Button>
          <div className="signin__links">
            <Button type="submit" name="intent" value="send" variant="ghost" formNoValidate disabled={pending}>
              Send a New Code
            </Button>
            <Button type="submit" name="intent" value="restart" variant="ghost" formNoValidate disabled={pending}>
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
  );
}
