import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { isPreApproved } from "@/lib/access";

const PUBLIC = ["/status"];

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    // The only way in: a six-digit code emailed by lib/signin.ts. Holding the code proves the address.
    Credentials({
      id: "email-code",
      name: "Email code",
      credentials: { email: {}, code: {} },
      async authorize(input) {
        const { normaliseEmail, nameFromEmail, verifyCode } = await import("@/lib/signin");
        const email = normaliseEmail(input?.email);
        const code = String(input?.code ?? "");
        if (!email || !/^\d{6}$/.test(code) || !(await verifyCode(email, code))) return null;
        return { id: email, email, name: nameFromEmail(email) };
      },
    }),
  ],
  pages: { signIn: "/signin", error: "/signin" },
  // Browsers keep a cookie for at most 400 days, so this is as close to "never expires" as a session gets.
  // It ends at sign-out, when AUTH_SECRET changes, or at once for an address in ACCESS_BLOCKED_EMAILS.
  session: { strategy: "jwt", maxAge: 400 * 24 * 60 * 60 },
  trustHost: true,
  callbacks: {
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl;
      const to = (path: string) => Response.redirect(new URL(path, request.nextUrl));
      if (PUBLIC.includes(pathname)) return true;

      const email = session?.user?.email;
      if (!email) return pathname === "/signin" ? true : false;

      // Checked on every request so allow-list changes apply without a new sign-in.
      const approved = isPreApproved(email);
      if (!approved) return pathname === "/access" ? true : to("/access");
      if (pathname === "/access" || pathname === "/signin" || pathname === "/") return to("/home");
      return true;
    },
  },
});
