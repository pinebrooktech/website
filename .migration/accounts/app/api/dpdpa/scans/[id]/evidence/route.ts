import { ScannerError, evidenceFile } from "@/lib/dpdpa/client";
import { scanAccess } from "@/lib/dpdpa/route";

export const dynamic = "force-dynamic";

const PASS_HEADERS = ["content-type", "content-disposition", "x-evidence-sha256", "x-evidence-verified"];

/** Evidence files (screenshots, saved pages), passed through from the scanner for the team, and for clients on scans in their own history. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const access = await scanAccess(`/api/dpdpa/scans/${id}/evidence`, id);
  if (access instanceof Response) return access;
  const path = new URL(request.url).searchParams.get("path") ?? "";
  if (!path || path.length > 500) return new Response("Missing path", { status: 400 });
  try {
    const upstream = await evidenceFile(access.viewer.caller, id, path);
    if (!upstream.ok) return new Response("Not found", { status: upstream.status === 404 ? 404 : 502 });
    const headers = new Headers({
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
      // Saved pages are the scanned site's HTML: never let them run here.
      "content-security-policy": "sandbox; default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'",
    });
    for (const name of PASS_HEADERS) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(upstream.body, { headers });
  } catch (error) {
    if (error instanceof ScannerError) return new Response(error.message, { status: 502 });
    throw error;
  }
}
