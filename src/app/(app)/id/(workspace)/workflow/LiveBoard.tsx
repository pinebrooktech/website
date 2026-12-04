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

let signedOut = false;

function Realtime({ url, children }: { url: string; children: ReactNode }) {
  const [client] = useState(() => createRealtimeClient({ url }));
  return <RealtimeProvider client={client}>{children}</RealtimeProvider>;
}

function LiveCards({ sealedQuery, initialRows, hiddenDone, cutoff, email, access }: Omit<Props, "url">) {
  const [query] = useState(sealedQuery);
  const refreshQuery = useCallback(async () => {
    if (signedOut) throw new Error("Signed out");
    const response = await fetch("/api/workflow/live", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, cutoff }),
    });
    if (response.redirected || response.status === 401 || response.status === 400) {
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
