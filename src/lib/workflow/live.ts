import "server-only";
import { createRealtime, pgParam, rawSql } from "@neon/realtime/server";
import { databaseName } from "@/lib/db";
import { CARD_COLUMNS, type CardRow } from "./rows";

const url = process.env.NEON_REALTIME_URL;
const secret = process.env.NEON_REALTIME_SECRET;

export const realtimeUrl = url && secret && databaseName ? url : null;

let server: ReturnType<typeof createRealtime> | null = null;
const realtime = () => (server ??= createRealtime({ secret: secret!, db: databaseName }));

const cardsQuery = (cutoff: Date) =>
  rawSql<CardRow>(
    `SELECT ${CARD_COLUMNS} FROM workflow_cards WHERE archived_at IS NULL AND NOT coalesce(col = 'done' AND done_at < $1, false) ORDER BY position, created_at, id`,
    [pgParam.timestamptz(cutoff)],
  );

export const sealCards = (cutoff: Date) => realtime().seal({ query: cardsQuery(cutoff) });
