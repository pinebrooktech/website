import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { isBlocked } from "@/lib/access";
import { appPath, inApp } from "@/lib/paths";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    // The only way in: a six-digit code emailed by lib/signin.ts. Holding the code proves the address.
    Credentials({
      id: "email-code",
      name: "Email code",
      credentials: { email: {}, code: {} },
      async authorize(input) {
        const { normaliseEmail, nameFromEmail, verifyCode } = await import("@/lib/signin");
        const { record } = await import("@/lib/audit");
        const email = normaliseEmail(input?.email);
        const code = String(input?.code ?? "");
        if (!email || !/^\d{6}$/.test(code)) return null;
        if (!(await verifyCode(email, code))) {
          await record(null, "auth.code_refused", email);
          return null;
        }
        const { ensureUser, isUnknownStaff } = await import("@/lib/iam");
        // A staff account removed after its code was sent must not come back through that code.
        if (await isUnknownStaff(email)) {
          await record(null, "auth.signin_refused", email, { reason: "no staff account" });
          return null;
        }
        const { user, created } = await ensureUser(email, nameFromEmail(email));
        if (created) await record({ email, role: user.role }, "iam.user_created", email, { role: user.role, organisation: user.organisationName });
        if (user.suspended || isBlocked(email)) {
          await record({ email, role: user.role }, "auth.signin_refused", email, { reason: user.suspended ? "suspended" : "blocked" });
          return null;
        }
        return { id: email, email, name: user.name };
      },
    }),
  ],
  pages: { signIn: appPath("/signin"), error: appPath("/signin") },
  // Browsers keep a cookie for at most 400 days, so this is as close to "never expires" as a session gets.
  // It ends at sign-out, when AUTH_SECRET changes, or at once when an admin suspends the person.
  session: { strategy: "jwt", maxAge: 400 * 24 * 60 * 60 },
  trustHost: true,
  events: {
    async signIn({ user }) {
      if (!user.email) return;
      const [{ record }, { getUser }] = await Promise.all([import("@/lib/audit"), import("@/lib/iam")]);
      const person = await getUser(user.email);
      await record({ email: user.email, role: person?.role ?? "guest" }, "auth.signin", user.email);
    },
    async signOut(message) {
      const email = "token" in message ? message.token?.email : null;
      if (!email) return;
      const [{ record }, { getUser }] = await Promise.all([import("@/lib/audit"), import("@/lib/iam")]);
      const person = await getUser(email);
      await record({ email, role: person?.role ?? "guest" }, "auth.signout", email);
    },
  },
  callbacks: {
    // Only "signed in or not" is decided here. What each person may see depends on their role,
    // which lives in the database and is checked by each page and action (lib/session.ts).
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl;
      // The proxy only matches the workspace and the signed-in APIs, but never redirect a path outside the app, whatever the matcher says.
      const isApi = pathname.startsWith("/api/");
      if (!inApp(pathname) && !isApi) return true;
      // A signed-out call to an API gets a 401 it can read, not a redirect to the HTML sign-in page. Pages keep the redirect.
      if (!session?.user?.email) {
        if (isApi) return Response.json({ message: "Sign in to use this." }, { status: 401, headers: { "Cache-Control": "no-store" } });
        return pathname === appPath("/signin");
      }
      if (pathname === appPath("/signin") || pathname === appPath("/")) return Response.redirect(new URL(appPath("/home"), request.nextUrl));
      return true;
    },
  },
});
