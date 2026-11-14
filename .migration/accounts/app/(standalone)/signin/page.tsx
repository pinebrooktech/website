import { Button } from "@/components/Button";
import { SectionHeading } from "@/components/SectionHeading";

import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { mailConfigured } from "@/lib/signin";
import { EmailCodeForm } from "./EmailCodeForm";

export const metadata = { title: "Sign in" };

// Without a client the button would send people to Google's "OAuth client was not found" page.
const googleConfigured = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

async function continueWithGoogle() {
  "use server";
  if (!googleConfigured) redirect("/signin?error=Configuration");
  await signIn("google", { redirectTo: "/home" });
}

const ERRORS: Record<string, string> = {
  AccessDenied: "Google has not verified that account's email address, so it cannot be used here.",
  Configuration: "Sign-in is not set up correctly yet. Ask an admin to check the Google settings.",
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const problem = error ? (ERRORS[error] ?? "Sign-in did not finish. Try again.") : null;
  // Development prints codes to the server log, so the form works there without a mail service.
  const codes = mailConfigured || process.env.NODE_ENV !== "production";
  return (
    <div
      data-theme="dark"
      style={{
        minHeight: "100dvh",
        boxSizing: "border-box",
        background: "var(--surface)",
        color: "var(--text)",
        fontFamily: "var(--font-sans)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
          padding: "24px 5%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <img src="/logo.png" alt="PineBrook" style={{ width: "44px", height: "44px" }} />
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "20px", color: "var(--ink)" }}>
            PineBrook Accounts
          </span>
        </div>
        <a href="mailto:it@pinebrooktechnologies.com" style={{ fontSize: "14px", lineHeight: "20px", padding: "12px 0" }}>
          Trouble signing in?
        </a>
      </header>
      <main
        style={{
          flexGrow: 1,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "64px",
          padding: "48px 5% 96px",
          maxWidth: "80rem",
          width: "90%",
          margin: "0 auto",
          boxSizing: "content-box",
        }}
      >
        <section style={{ flex: "1 1 460px", minWidth: "0", display: "flex", flexDirection: "column", gap: "32px" }}>
          <SectionHeading as="h1" title="One account for your PineBrook" accent="workspace" align="start" />
        </section>
        <section
          style={{
            flex: "1 1 400px",
            maxWidth: "460px",
            minWidth: "0",
            boxSizing: "border-box",
            border: "1px solid var(--edge)",
            borderRadius: "var(--radius-3xl)",
            padding: "48px",
            display: "flex",
            flexDirection: "column",
            gap: "24px",
            background: "var(--surface)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <h2 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>Sign in</h2>
            <p style={{ margin: "0", fontSize: "14px", lineHeight: "20px", color: "var(--text-muted)" }}>
              {googleConfigured && codes
                ? "Use your work Google account, or a code sent to your work email."
                : googleConfigured
                  ? "Use your work Google account."
                  : codes
                    ? "Use a code sent to your work email."
                    : "Sign-in is not set up yet. Email it@pinebrooktechnologies.com for help."}
            </p>
          </div>
          {problem ? (
            <p
              role="alert"
              style={{
                margin: 0,
                padding: "12px 16px",
                borderRadius: "var(--radius-xl)",
                background: "var(--danger)",
                color: "var(--white)",
                font: "var(--text-body-sm)",
              }}
            >
              {problem}
            </p>
          ) : null}
          {googleConfigured ? (
            <form action={continueWithGoogle} style={{ display: "flex", flexDirection: "column" }}>
              <Button type="submit" variant="primary" size="lg" iconRight>
                Continue with Google
              </Button>
            </form>
          ) : null}
          {codes ? <EmailCodeForm divider={googleConfigured} /> : null}
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span style={{ flexGrow: 1, height: "1px", background: "var(--rule)" }} />
            <span
              style={{
                font: "500 12px/16px var(--font-sans)",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                color: "var(--text-muted)",
              }}
            >
              What happens next
            </span>
            <span style={{ flexGrow: 1, height: "1px", background: "var(--rule)" }} />
          </div>
          <ol
            style={{
              margin: "0",
              padding: "0",
              listStyle: "none",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              fontSize: "14px",
              lineHeight: "20px",
              color: "var(--text)",
            }}
          >
            <li style={{ display: "flex", gap: "12px" }}>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--accent-text)" }}>01</span>
              <span>{codes ? "Google or an emailed code confirms who you are." : "Google confirms your identity."}</span>
            </li>
            <li style={{ display: "flex", gap: "12px" }}>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--accent-text)" }}>02</span>
              <span>A workspace is provisioned for you.</span>
            </li>
            <li style={{ display: "flex", gap: "12px" }}>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--accent-text)" }}>03</span>
              <span>
                Pre-approved accounts enter at once. <br />
                Everyone else waits for an admin.
              </span>
            </li>
          </ol>
          <p style={{ margin: "0", fontSize: "12px", lineHeight: "16px", color: "var(--text-muted)" }}>
            New here? Signing in also creates your access request.
          </p>
        </section>
      </main>
    </div>
  );
}
