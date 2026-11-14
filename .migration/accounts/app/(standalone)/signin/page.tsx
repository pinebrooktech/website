import { Button } from "@/components/Button";
import { SectionHeading } from "@/components/SectionHeading";

import { CODE_MINUTES, mailConfigured } from "@/lib/signin";
import { EmailCodeForm } from "./EmailCodeForm";

export const metadata = { title: "Sign in" };

const ERRORS: Record<string, string> = {
  Configuration: "Sign-in is not set up correctly yet. Email it@pinebrooktechnologies.com for help.",
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const problem = error ? (ERRORS[error] ?? "Sign-in did not finish. Try again.") : null;
  // Development prints codes to the server log, so the form works there without a mail service.
  // Codes are signed with AUTH_SECRET and sessions need it too, so without it the form cannot work.
  const codes = Boolean(process.env.AUTH_SECRET) && (mailConfigured || process.env.NODE_ENV !== "production");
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
              {codes ? "We email a code to your work address." : "Sign-in is not set up yet. Email it@pinebrooktechnologies.com for help."}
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
          {codes ? <EmailCodeForm divider={false} /> : null}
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
              <span>Enter your work email and we send a six-digit code.</span>
            </li>
            <li style={{ display: "flex", gap: "12px" }}>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--accent-text)" }}>02</span>
              <span>Type it in within {CODE_MINUTES} minutes. It works once.</span>
            </li>
            <li style={{ display: "flex", gap: "12px" }}>
              <span style={{ fontFamily: "var(--font-mono)", color: "var(--accent-text)" }}>03</span>
              <span>You stay signed in on this device until you sign out.</span>
            </li>
          </ol>
          <p style={{ margin: "0", fontSize: "12px", lineHeight: "16px", color: "var(--text-muted)" }}>
            Codes go to PineBrook addresses and approved partners. Need access? Email it@pinebrooktechnologies.com.
          </p>
        </section>
      </main>
    </div>
  );
}
