import { Button } from "@/components/Button";
import { SectionHeading } from "@/components/SectionHeading";

import { signIn } from "@/auth";

export const metadata = { title: "Sign in with Google" };

async function continueWithGoogle() {
  "use server";
  await signIn("google", { redirectTo: "/home" });
}

const ERRORS: Record<string, string> = {
  AccessDenied: "Google has not verified that account's email address, so it cannot be used here.",
  Configuration: "Sign-in is not set up correctly yet. Ask an admin to check the Google settings.",
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const problem = error ? (ERRORS[error] ?? "Sign-in did not finish. Try again.") : null;
  return (
    <div
      data-theme="dark"
      style={{
        minHeight: "100dvh",
        boxSizing: "border-box",
        background: "radial-gradient(900px 600px at 78% 40%, rgba(0,102,214,0.28), rgba(0,102,214,0) 70%), var(--surface)",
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
        <a href="mailto:support@pinebrooktechnologies.com" style={{ fontSize: "14px", lineHeight: "20px", padding: "12px 0" }}>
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
            <h2 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>Sign in.</h2>
            <p style={{ margin: "0", fontSize: "14px", lineHeight: "20px", color: "var(--text-muted)" }}>Use your work Google account.</p>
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
          <form action={continueWithGoogle} style={{ display: "flex", flexDirection: "column" }}>
            <Button type="submit" variant="primary" size="lg" iconRight>
              Continue with Google
            </Button>
          </form>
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
              <span>Google confirms your identity.</span>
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
