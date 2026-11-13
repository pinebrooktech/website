import { auth, signOut } from "@/auth";
import { initials } from "@/lib/access";
import { Button } from "@/components/Button";

export const metadata = { title: "Access check and approval window" };

async function leave() {
  "use server";
  await signOut({ redirectTo: "/signin" });
}

export default async function AccessPage() {
  const user = (await auth())?.user;
  return (
    <div
      data-theme="light"
      style={{
        minHeight: "100dvh",
        boxSizing: "border-box",
        background: "var(--surface-alt)",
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
          padding: "20px 5%",
          background: "var(--surface)",
          borderBottom: "1px solid var(--rule)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <img src="/logo.png" alt="PineBrook" style={{ width: "40px", height: "40px" }} />
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "18px", color: "var(--ink)" }}>
            PineBrook Accounts
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "14px", lineHeight: "20px" }}>
          <span
            style={{
              width: "32px",
              height: "32px",
              borderRadius: "var(--radius-full)",
              background: "var(--surface-contrast)",
              color: "var(--white)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              font: "600 12px/16px var(--font-sans)",
            }}
          >
            {initials(user?.name, user?.email)}
          </span>
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-muted)" }}>{user?.email}</span>
          <form action={leave}>
            <Button type="submit" variant="ghost" style={{ padding: "0" }}>
              Sign out
            </Button>
          </form>
        </div>
      </header>
      <main
        style={{
          flexGrow: 1,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-start",
          gap: "32px",
          padding: "48px 5% 64px",
          maxWidth: "80rem",
          width: "90%",
          margin: "0 auto",
          boxSizing: "content-box",
        }}
      >
        <section
          style={{
            flex: "999 1 560px",
            minWidth: "0",
            boxSizing: "border-box",
            background: "var(--surface-raised)",
            border: "1.5px solid var(--primary)",
            borderRadius: "var(--radius-3xl)",
            padding: "48px",
            display: "flex",
            flexDirection: "column",
            gap: "32px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <h1 style={{ margin: "0", font: "600 40px/1.2 var(--font-display)", color: "var(--ink)" }}>
              Your request is with <span style={{ color: "var(--accent-text)" }}>an admin.</span>
            </h1>
            <p style={{ margin: "0", maxWidth: "42rem", fontSize: "18px", lineHeight: "28px", color: "var(--text-muted)" }}>
              Google confirmed your account.
              <br />
              An admin would approve people before they can see project work.
            </p>
          </div>
          <dl style={{ margin: "0", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "24px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <dt
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Organisation
              </dt>
              <dd style={{ margin: "0", font: "600 16px/24px var(--font-sans)", color: "var(--ink)" }}>Doon Valley Retail</dd>
              <dd style={{ margin: "0", font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
                matched by doonretail.example
              </dd>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <dt
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Requested role
              </dt>
              <dd style={{ margin: "0", font: "600 16px/24px var(--font-sans)", color: "var(--ink)" }}>Customer viewer</dd>
              <dd style={{ margin: "0", fontSize: "13px", lineHeight: "20px", color: "var(--text-muted)" }}>The admin can change this</dd>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <dt
                style={{
                  font: "500 12px/16px var(--font-sans)",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "var(--text-muted)",
                }}
              >
                Approver
              </dt>
              <dd style={{ margin: "0", font: "600 16px/24px var(--font-sans)", color: "var(--ink)" }}>Rohit Bisht</dd>
              <dd style={{ margin: "0", fontSize: "13px", lineHeight: "20px", color: "var(--text-muted)" }}>Organisation admin</dd>
            </div>
          </dl>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              padding: "24px",
              borderRadius: "var(--radius-2xl)",
              background: "var(--surface-alt)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "16px", flexWrap: "wrap" }}>
              <span style={{ font: "600 16px/24px var(--font-sans)", color: "var(--ink)" }}>Approval window</span>
              <span style={{ font: "500 14px/20px var(--font-mono)", color: "var(--ink)" }}>51 h of 72 h left</span>
            </div>
            <div
              role="img"
              aria-label="21 of 72 hours used"
              style={{ height: "8px", borderRadius: "var(--radius-full)", background: "var(--rule)", display: "flex" }}
            >
              <span style={{ width: "29%", borderRadius: "var(--radius-full)", background: "var(--primary)" }} />
            </div>
            <p style={{ margin: "0", fontSize: "14px", lineHeight: "20px", color: "var(--text-muted)" }}>
              If nobody responds in 72 hours the request expires and you can send it again.
            </p>
          </div>
          <ol
            style={{
              margin: "0",
              padding: "0",
              listStyle: "none",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
              gap: "12px",
            }}
          >
            <li style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px", borderTop: "3px solid var(--primary)" }}>
              <span style={{ font: "500 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>01 Done</span>
              <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Signed in with Google</span>
            </li>
            <li style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px", borderTop: "3px solid var(--primary)" }}>
              <span style={{ font: "500 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>02 Done</span>
              <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Organisation matched</span>
            </li>
            <li
              style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px", borderTop: "3px dashed var(--primary)" }}
            >
              <span style={{ font: "600 12px/16px var(--font-mono)", color: "var(--accent-text)" }}>03 Now</span>
              <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>Waiting for approval</span>
            </li>
            <li style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px", borderTop: "3px solid var(--rule)" }}>
              <span style={{ font: "500 12px/16px var(--font-mono)", color: "var(--text-muted)" }}>04 Next</span>
              <span style={{ font: "600 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>Workspace opens</span>
            </li>
          </ol>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
            <Button variant="primary">Remind the Admin</Button>
            <form action={leave}>
              <Button type="submit" variant="outline">
                Use a Different Account
              </Button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
