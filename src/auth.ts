import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { isBlocked } from "@/lib/access";
import { appPath, inApp } from "@/lib/paths";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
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
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl;
      const isApi = pathname.startsWith("/api/");
      // The portal is closed: every address under /id except the work-in-progress page, sign-in included, goes there.
      if (inApp(pathname) && pathname !== appPath("/")) return Response.redirect(new URL(appPath("/"), request.nextUrl));
      if (!inApp(pathname) && !isApi) return true;
      if (pathname === appPath("/")) return true; // the work-in-progress page: public, no data
      if (!session?.user?.email) return Response.json({ message: "Sign in to use this." }, { status: 401, headers: { "Cache-Control": "no-store" } });
      return true;
    },
  },
});
