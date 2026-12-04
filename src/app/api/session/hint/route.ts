import { auth } from "@/auth";
import { initials } from "@/lib/access";
import { configured } from "@/lib/db";
import { getUser } from "@/lib/iam";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store" };
const signedOut = { signedIn: false, name: "", initials: "", role: null };

export async function GET() {
  const email = (await auth())?.user?.email?.toLowerCase();
  if (!email) return Response.json(signedOut, { headers });
  let person = null;
  if (configured) {
    try {
      person = await getUser(email);
    } catch {}
  }
  if (person?.suspended) return Response.json(signedOut, { headers });
  const name = person?.name || email.split("@")[0];
  return Response.json({ signedIn: true, name, initials: initials(name, email), role: person?.role ?? "guest" }, { headers });
}
