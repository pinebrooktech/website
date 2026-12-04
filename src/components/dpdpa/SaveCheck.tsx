"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useSessionHint } from "../../contexts/SessionHintContext";
import { writePending } from "@/lib/dpdpa/pending";
import { ONBOARD } from "@/lib/onboard";
import { appPath, safeAppPath } from "@/lib/paths";
import { Button, Card } from "../ui";

export type FinishedCheck = { org: { name: string; sector: string; size: string; kids: "yes" | "no" }; answers: Record<string, string> };

export function resultTarget(signedIn: boolean): string {
  const after = safeAppPath(appPath("/readiness?save=1"));
  return signedIn ? after : `${ONBOARD.signIn}?${new URLSearchParams({ callbackUrl: after })}`;
}

export function handOffCheck({ org, answers }: FinishedCheck, signedIn: boolean): boolean {
  const kept = writePending({
    id: crypto.randomUUID(),
    at: Date.now(),
    organisation: org.name.trim(),
    sector: org.sector,
    size: org.size,
    kids: org.kids,
    answers,
  });
  if (!kept) return false;
  window.location.assign(resultTarget(signedIn));
  return true;
}

export function SaveCheck({ org, answers }: FinishedCheck) {
  const { signedIn } = useSessionHint();
  const [blocked, setBlocked] = useState(false);
  const started = useRef(false);

  const go = useCallback(() => {
    setBlocked(!handOffCheck({ org, answers }, signedIn));
  }, [org, answers, signedIn]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    go();
  }, [go]);

  if (blocked) {
    return (
      <Card className="flex flex-col gap-3 items-start" data-save-check>
        <p role="alert" className="m-0 text-base text-bad">
          This browser blocked saving your answers, so they cannot carry through sign-in. Allow site storage and try again.
        </p>
        <Button variant="secondary" onClick={go}>
          Try Again
        </Button>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-3 items-start" data-save-check>
      <p role="status" className="m-0 font-display text-xl text-ink">
        Taking you to your result…
      </p>
      <p className="m-0 text-base text-text-muted">Your answers go with you. If nothing happens, open your result yourself.</p>
      <Button size="lg" href={resultTarget(signedIn)}>
        Open My Result <ArrowRight className="w-5 h-5" aria-hidden="true" />
      </Button>
    </Card>
  );
}
