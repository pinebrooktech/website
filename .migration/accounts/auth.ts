import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { isPreApproved } from "@/lib/access";

const PUBLIC = ["/status"];

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google,
    // A six-digit code emailed by lib/signin.ts. Holding the code proves the address, so the same domain rules apply.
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
  trustHost: true,
  callbacks: {
    // Access is decided by email domain, so the address must be one Google has verified.
    signIn({ account, profile }) {
      if (account?.provider === "google") return profile?.email_verified === true;
      return true;
    },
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
