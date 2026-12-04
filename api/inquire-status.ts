import type { VercelRequest, VercelResponse } from "./inquire";
import { guardOrigin } from "./_origin.js";

/**
 * Where an enquiry stands, for the visitor who sent it. The browser holds the reference and tracking
 * token Accounts gave when the enquiry arrived; this asks Accounts with the shared secret, which never
 * reaches the browser, and passes back the status and the team's reply, nothing else.
 */

const ACCOUNTS_QUERIES_URL = process.env.ACCOUNTS_QUERIES_URL || "https://accounts.pinebrooktechnologies.com/api/queries";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!guardOrigin(req, res)) return;
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method Not Allowed" });
  }
  const ref = typeof req.body?.ref === "string" ? req.body.ref.slice(0, 20) : "";
  const track = typeof req.body?.track === "string" ? req.body.track.slice(0, 64) : "";
  const secret = process.env.QUERIES_INTAKE_SECRET;
  if (!ref || !track || !secret) return res.status(400).json({ message: "Missing reference." });

  try {
    const response = await fetch(`${ACCOUNTS_QUERIES_URL}/status?${new URLSearchParams({ ref, track })}`, {
      headers: { Authorization: `Bearer ${secret}` },
      signal: AbortSignal.timeout(10_000),
    });
    if (response.status === 404) return res.status(404).json({ message: "This enquiry is no longer on file." });
    if (!response.ok) throw new Error(`Accounts answered ${response.status}`);
    return res.status(200).json(await response.json());
  } catch (error) {
    console.error("Enquiry status not fetched:", error instanceof Error ? error.message : error);
    return res.status(502).json({ message: "Could not check just now." });
  }
}
