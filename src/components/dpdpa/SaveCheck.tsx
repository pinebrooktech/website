"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useSessionHint } from "../../contexts/SessionHintContext";
import { writePending } from "@/lib/dpdpa/pending";
import { appPath, safeAppPath } from "@/lib/paths";
import { Button, Card } from "../ui";

/**
 * "Save and Track This Check" on the public results. The click keeps the answers in this browser and goes to sign-in, with a
 * callback to the workspace's readiness page; that page, and only after the visitor is signed in, stores the answers as their
 * check. Until then nothing has left the browser, and nothing is sent without this click.
 */
export function SaveCheck({ org, answers }: { org: { name: string; sector: string; size: string; kids: "yes" | "no" }; answers: Record<string, string> }) {
  const { signedIn } = useSessionHint();
  const [blocked, setBlocked] = useState(false);

  const save = () => {
    const kept = writePending({
      id: crypto.randomUUID(),
      at: Date.now(),
      organisation: org.name.trim(),
      sector: org.sector,
      size: org.size,
      kids: org.kids,
      answers,
    });
    if (!kept) {
      setBlocked(true);
      return;
    }
    const after = safeAppPath(appPath("/readiness?save=1"));
    window.location.assign(signedIn ? after : `${appPath("/signin")}?${new URLSearchParams({ callbackUrl: after })}`);
  };

  return (
    <Card className="flex flex-col gap-3" data-save-check>
      <div className="font-display text-xl text-ink">Keep this check and track it</div>
      <p className="m-0 text-base text-text-muted">
        Sign in to save these answers to your PineBrook workspace, where you can come back to them and re-check as things change. Nothing is saved until you click.
      </p>
      <div>
        <Button size="lg" onClick={save}>
          Save and Track This Check <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </Button>
      </div>
      {blocked ? (
        <p role="alert" className="m-0 text-sm text-bad">
          This browser blocked saving your answers, so they cannot carry through sign-in. Allow site storage and try again.
        </p>
      ) : null}
    </Card>
  );
}
