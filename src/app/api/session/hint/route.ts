import { auth } from "@/auth";
import { initials } from "@/lib/access";
import { configured } from "@/lib/db";
import { getUser } from "@/lib/iam";

// What the marketing header needs to know about the visitor, without making any marketing page dynamic: the header calls this from the
// browser. It reads the session cookie and, for a signed-in person, their role; it writes nothing (no "last seen", no audit entry).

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
  // A suspended or removed account is not shown as signed in.
  if (person?.suspended) return Response.json(signedOut, { headers });
  const name = person?.name || email.split("@")[0];
  return Response.json({ signedIn: true, name, initials: initials(name, email), role: person?.role ?? "guest" }, { headers });
}
