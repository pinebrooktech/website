export const dynamic = "force-static";

export function GET() {
  return Response.json({ build: process.env.NEXT_PUBLIC_BUILD_ID ?? "local" }, { headers: { "cache-control": "public, max-age=0, must-revalidate" } });
}
