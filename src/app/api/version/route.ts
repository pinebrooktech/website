export const dynamic = "force-dynamic";

/** The build being served now. An open tab compares it with the build it loaded (components/UpdateToast.tsx). */
export function GET() {
  return Response.json({ build: process.env.NEXT_PUBLIC_BUILD_ID ?? "local" }, { headers: { "cache-control": "no-store" } });
}
