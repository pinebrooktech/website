// Neon Function: a schedule trigger calls this every five minutes, and it asks the app to run its uptime checks.
// The checks stay in the app, next to the monitor settings and incident logic. This only keeps time.
import { parseTriggerDelivery } from "@neon/functions/triggers";

export default {
  async fetch(request: Request): Promise<Response> {
    // Only Neon's trigger can set this header on the deployed function, so a public caller gets a 401.
    const delivery = await parseTriggerDelivery(request);
    if (!delivery.ok) return new Response(delivery.error, { status: delivery.error === "invalid_body" ? 400 : 401 });

    const appUrl = process.env.APP_URL;
    const secret = process.env.CRON_SECRET;
    if (!appUrl || !secret) return Response.json({ error: "Set APP_URL and CRON_SECRET on this function" }, { status: 503 });

    const response = await fetch(new URL("/api/cron/ping", appUrl), {
      headers: { authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(60_000),
    });
    const result = await response.text();
    return new Response(result, { status: response.ok ? 200 : 502, headers: { "content-type": "application/json" } });
  },
};
