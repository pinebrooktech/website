"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { scoreFrom, type ScoreModel } from "@/lib/dpdpa/attest-score";
import { saveAttestations } from "../../actions";

type State = "idle" | "saving" | "saved" | "error";
type Value = { picked: ReadonlySet<string>; model: ScoreModel; scanner: number | null; state: State; toggle: (id: string, on: boolean) => void };

const Context = createContext<Value | null>(null);
const DELAY_MS = 1500;
const same = (a: ReadonlySet<string>, b: ReadonlySet<string>) => a.size === b.size && [...a].every((id) => b.has(id));

export function AttestProvider({ scanId, model, initial, children }: { scanId: string; model: ScoreModel; initial: string[]; children: ReactNode }) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set(initial));
  const [state, setState] = useState<State>("idle");
  const latest = useRef<ReadonlySet<string>>(picked);
  const saved = useRef<ReadonlySet<string>>(picked);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const chain = useRef<Promise<void>>(Promise.resolve());

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    chain.current = chain.current.then(async () => {
      const next = latest.current;
      if (same(next, saved.current)) return;
      setState("saving");
      try {
        await saveAttestations(scanId, [...next]);
        saved.current = next;
        setState(same(latest.current, next) ? "saved" : "idle");
      } catch {
        setState("error");
      }
    });
  }, [scanId]);

  const toggle = useCallback(
    (id: string, on: boolean) => {
      const next = new Set(latest.current);
      if (on) next.add(id);
      else next.delete(id);
      latest.current = next;
      setPicked(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, DELAY_MS);
    },
    [flush],
  );

  useEffect(() => {
    const leave = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", leave);
    return () => {
      document.removeEventListener("visibilitychange", leave);
      flush();
    };
  }, [flush]);

  return <Context value={{ picked, model, scanner: model.base, state, toggle }}>{children}</Context>;
}

export function AttestBox({ controlId, points }: { controlId: string; points: number }) {
  const attest = useContext(Context);
  if (!attest) return null;
  return (
    <div className="rp-attest no-print">
      <label>
        <input type="checkbox" checked={attest.picked.has(controlId)} onChange={(event) => attest.toggle(controlId, event.target.checked)} />
        <span>I confirm this is in place</span>
        <span className="rp-chip">+{points} points</span>
      </label>
    </div>
  );
}

const STATUS: Record<State, string> = { idle: "", saving: " · Saving", saved: " · Saved", error: " · Could not save. Tick again to retry" };

export function AttestedScore({ always = false }: { always?: boolean }) {
  const attest = useContext(Context);
  if (!attest) return null;
  const updated = scoreFrom(attest.model, attest.picked);
  if (!updated && !always) return null;
  return (
    <p className="rp-attested" role="status">
      {updated ? (
        <>
          <strong>Updated score {updated.score}/100</strong> · {updated.band}
          {attest.scanner !== null ? ` · Scanner score ${attest.scanner}/100` : ""}
          {STATUS[attest.state]}
        </>
      ) : (
        <>Tick a check under Needs your confirmation once it is in place. Your score goes up by that check&apos;s points.</>
      )}
    </p>
  );
}
