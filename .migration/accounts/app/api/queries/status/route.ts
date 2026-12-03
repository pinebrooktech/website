import { createHash, timingSafeEqual } from "node:crypto";
import { statusLabel, trackedQuery } from "@/lib/queries";

// Where the website follows an enquiry for its visitor: the reference and tracking token it was
// given when the enquiry arrived, sent by the website's server with the intake secret. It returns the
// status and the team's reply, and nothing else about the enquiry.

export const dynamic = "force-dynamic";

function authorised(header: string | null) {
  const secret = process.env.QUERIES_INTAKE_SECRET;
  if (!secret || secret.length < 24) return false;
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest((header ?? "").replace(/^Bearer\s+/i, "")), digest(secret));
}

export async function GET(request: Request) {
  if (!authorised(request.headers.get("authorization"))) return Response.json({ error: "Not authorised." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const query = await trackedQuery(searchParams.get("ref") ?? "", searchParams.get("track") ?? "");
  if (!query || query.archivedAt) return Response.json({ error: "No such enquiry." }, { status: 404 });
  return Response.json({
    ref: query.ref,
    status: query.status,
    label: statusLabel(query.status),
    receivedAt: query.createdAt,
    reply: query.reply,
    repliedAt: query.repliedAt,
  });
}
