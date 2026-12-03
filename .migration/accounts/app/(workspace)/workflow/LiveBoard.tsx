"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { createRealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import { RealtimeProvider, useLiveQuery } from "@neon/realtime-react";
import { toCard, type CardRow } from "@/lib/workflow/rows";
import { Board, type BoardAccess } from "./Board";

type Props = {
  url: string;
  sealedQuery: SealedLiveQuery<CardRow>;
  initialRows: CardRow[];
  hiddenDone: number;
  cutoff: string;
  email: string;
  access: BoardAccess;
};

// A full page load resets this.
let signedOut = false;

function Realtime({ url, children }: { url: string; children: ReactNode }) {
  // One client per mounted app, created in the browser tree so the server render never connects.
  const [client] = useState(() => createRealtimeClient({ url }));
  return <RealtimeProvider client={client}>{children}</RealtimeProvider>;
}

function LiveCards({ sealedQuery, initialRows, hiddenDone, cutoff, email, access }: Omit<Props, "url">) {
  // Server re-renders send a fresh object for the same query. Keep the first; renewals go through refreshQuery.
  const [query] = useState(sealedQuery);
  const refreshQuery = useCallback(async () => {
    if (signedOut) throw new Error("Signed out");
    const response = await fetch("/api/workflow/live", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, cutoff }),
    });
    // The proxy answers a signed-out request with a redirect to sign-in, not a 401.
    if (response.redirected || response.status === 401 || response.status === 400) {
      // Signed out, someone else signed in, or the day rolled over: start again from the server.
      signedOut = true;
      window.location.reload();
      throw new Error("Reloading");
    }
    if (!response.ok) throw new Error(`Could not renew the live board (${response.status})`);
    return (await response.json()) as SealedLiveQuery<CardRow>;
  }, [email, cutoff]);

  const { data, status } = useLiveQuery(query, { refreshQuery, initialData: initialRows });
  const cards = useMemo(() => (data ?? initialRows).map(toCard), [data, initialRows]);
  return <Board cards={cards} hiddenDone={hiddenDone} live={status} access={access} />;
}

export function LiveBoard({ url, ...rest }: Props) {
  return (
    <Realtime url={url}>
      <LiveCards key={rest.sealedQuery.queryFingerprint} {...rest} />
    </Realtime>
  );
}
