import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { isBlocked } from "@/lib/access";
import { appPath, inApp } from "@/lib/paths";
import { isTestEmail, testAccount } from "@/lib/test-accounts";

async function admit(email: string, name: string) {
  const { ensureUser, isUnknownStaff } = await import("@/lib/iam");
  const { record } = await import("@/lib/audit");
  if (await isUnknownStaff(email)) {
    await record(null, "auth.signin_refused", email, { reason: "no staff account" });
    return null;
  }
  const { user, created } = await ensureUser(email, name);
  if (created) await record({ email, role: user.role }, "iam.user_created", email, { role: user.role, organisation: user.organisationName });
  if (user.suspended || isBlocked(email)) {
    await record({ email, role: user.role }, "auth.signin_refused", email, { reason: user.suspended ? "suspended" : "blocked" });
    return null;
  }
  return user;
}

const googleConfigured = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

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
        const fixed = testAccount(email);
        if (!(fixed ? fixed.code === code : await verifyCode(email, code))) {
          await record(null, "auth.code_refused", email);
          return null;
        }
        const user = await admit(email, nameFromEmail(email));
        if (!user) return null;
        if (fixed && user.role !== "guest" && user.role !== "client") {
          await record({ email, role: user.role }, "auth.signin_refused", email, { reason: "test account role" });
          return null;
        }
        return { id: email, email, name: user.name };
      },
    }),
    ...(googleConfigured ? [Google] : []),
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
    async signIn({ account, profile }) {
      if (account?.provider !== "google") return true;
      const { normaliseEmail, nameFromEmail } = await import("@/lib/signin");
      const email = normaliseEmail(profile?.email);
      if (!email || profile?.email_verified !== true || isTestEmail(email)) return false;
      return Boolean(await admit(email, nameFromEmail(email)));
    },
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl;
      const isApi = pathname.startsWith("/api/");
      if (!inApp(pathname) && !isApi) return true;
      if (!session?.user?.email) {
        if (isApi) return Response.json({ message: "Sign in to use this." }, { status: 401, headers: { "Cache-Control": "no-store" } });
        return pathname === appPath("/signin");
      }
      if (pathname === appPath("/signin") || pathname === appPath("/")) return Response.redirect(new URL(appPath("/home"), request.nextUrl));
      return true;
    },
  },
});
