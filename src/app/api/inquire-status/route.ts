import { limited } from "@/lib/ratelimit";
import { statusLabel, trackedQuery } from "@/lib/queries";

// Where an enquiry stands, for the visitor who sent it. The browser holds the reference and tracking token it was given when the
// enquiry arrived; this passes back the status and the team's reply, nothing else.

export const dynamic = "force-dynamic";

const PER_MINUTE = 30;

const fail = (status: number, message: string, headers?: HeadersInit) => Response.json({ message }, { status, headers });

export async function POST(request: Request) {
  if (limited(request, "inquire-status", PER_MINUTE)) return fail(429, "Too many requests. Please wait a minute and try again.", { "Retry-After": "60" });
  let body: { ref?: unknown; track?: unknown } = {};
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === "object") body = parsed;
  } catch {}
  const ref = typeof body.ref === "string" ? body.ref.slice(0, 20) : "";
  const track = typeof body.track === "string" ? body.track.slice(0, 64) : "";
  if (!ref || !track) return fail(400, "Missing reference.");

  try {
    const query = await trackedQuery(ref, track);
    if (!query || query.archivedAt) return fail(404, "This enquiry is no longer on file.");
    return Response.json({
      ref: query.ref,
      status: query.status,
      label: statusLabel(query.status),
      receivedAt: query.createdAt,
      reply: query.reply,
      repliedAt: query.repliedAt,
    });
  } catch (error) {
    console.error("Enquiry status not fetched:", error instanceof Error ? error.message : error);
    return fail(502, "Could not check just now.");
  }
}

export function GET() {
  return fail(405, "Method Not Allowed", { Allow: "POST" });
}
