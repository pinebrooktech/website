import Link from "next/link";
import { Button } from "@/components/Button";

export const metadata = { title: "New customer organisation" };

export default function OnboardPage() {
  return (
    <main
      data-theme="light"
      style={{
        flex: "999 1 560px",
        minWidth: "0",
        boxSizing: "border-box",
        padding: "32px",
        background: "var(--surface)",
        color: "var(--text)",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      <header style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "16px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: "0" }}>
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
            <Link href="/customers">Customers</Link> / New organisation
          </span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            New <span style={{ color: "var(--accent-text)" }}>organisation.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }} />
      </header>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "24px" }}>
        <div style={{ flex: "999 1 520px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "24px",
              background: "var(--surface-raised)",
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Organisation</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-name" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Name
                </label>
                <input
                  id="o-name"
                  type="text"
                  defaultValue="Kumaon Agro Foods"
                  placeholder=""
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-dom" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Primary domain
                </label>
                <input
                  id="o-dom"
                  type="text"
                  defaultValue="kumaonagro.example"
                  placeholder=""
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "13px",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-plan" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Plan
                </label>
                <select
                  id="o-plan"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                >
                  <option>[PLAN]</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-seats" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Seats
                </label>
                <input
                  id="o-seats"
                  type="text"
                  defaultValue="5"
                  placeholder=""
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-lead" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Account lead
                </label>
                <select
                  id="o-lead"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                >
                  <option>Mohit Semwal</option>
                  <option>Aditi Kandpal</option>
                  <option>Rahul Bhatt</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-portal" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Portal address
                </label>
                <input
                  id="o-portal"
                  type="text"
                  defaultValue="kumaonagro.portal.pinebrook.example"
                  placeholder=""
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "13px",
                  }}
                />
              </div>
            </div>
          </section>
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "24px",
              background: "var(--surface-raised)",
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Sign-up</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-pre" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Pre-approved domains
                </label>
                <input
                  id="o-pre"
                  type="text"
                  defaultValue=""
                  placeholder="None. Everyone waits for approval"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "13px",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-role" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Role on approval
                </label>
                <select
                  id="o-role"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                >
                  <option>Customer viewer</option>
                  <option>Organisation admin</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-win" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Approval window
                </label>
                <select
                  id="o-win"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                >
                  <option>72 hours</option>
                  <option>48 hours</option>
                  <option>24 hours</option>
                  <option>7 days</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-appr" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Approver
                </label>
                <select
                  id="o-appr"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                >
                  <option>Customer admin, then PineBrook admin</option>
                  <option>PineBrook admin only</option>
                </select>
              </div>
            </div>
          </section>
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "24px",
              background: "var(--surface-raised)",
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>First project</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-proj" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Project name
                </label>
                <input
                  id="o-proj"
                  type="text"
                  defaultValue="Farm Ledger"
                  placeholder=""
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-key" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Key
                </label>
                <input
                  id="o-key"
                  type="text"
                  defaultValue="FRM"
                  placeholder=""
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "13px",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-repo" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  GitHub repository
                </label>
                <select
                  id="o-repo"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                >
                  <option>pinebrook/farm-ledger (private)</option>
                  <option>Link later</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-tpl" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Board template
                </label>
                <select
                  id="o-tpl"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                >
                  <option>Backlog, In progress, In review, Done</option>
                </select>
              </div>
            </div>
          </section>
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "24px",
              background: "var(--surface-raised)",
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Customer admin</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-an" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Name
                </label>
                <input
                  id="o-an"
                  type="text"
                  defaultValue=""
                  placeholder="Full name"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="o-ae" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Google account email
                </label>
                <input
                  id="o-ae"
                  type="text"
                  defaultValue=""
                  placeholder="name@kumaonagro.example"
                  style={{
                    minHeight: "44px",
                    boxSizing: "border-box",
                    padding: "0 12px",
                    background: "var(--surface)",
                    border: "1px solid var(--edge)",
                    borderRadius: "var(--radius-xl)",
                    font: "400 14px/20px var(--font-sans)",
                    color: "var(--ink)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "13px",
                  }}
                />
              </div>
            </div>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                minHeight: "44px",
                font: "400 14px/20px var(--font-sans)",
                color: "var(--ink)",
              }}
            >
              <input
                type="checkbox"
                defaultChecked
                style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }}
              />
              Send the invite when the organisation is created
            </label>
          </section>
        </div>
        <div style={{ flex: "1 1 320px", minWidth: "0", display: "flex", flexDirection: "column", gap: "24px" }}>
          <section
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              padding: "24px",
              background: "var(--surface-raised)",
              border: "1.5px solid var(--primary)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Review</h2>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "16px",
                fontSize: "14px",
                lineHeight: "20px",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Organisation</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Kumaon Agro Foods</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "16px",
                fontSize: "14px",
                lineHeight: "20px",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Domain</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--ink)", textAlign: "right" }}>
                kumaonagro.example
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "16px",
                fontSize: "14px",
                lineHeight: "20px",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Plan</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>[PLAN], 5 seats</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "16px",
                fontSize: "14px",
                lineHeight: "20px",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Approval window</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>72 hours</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "16px",
                fontSize: "14px",
                lineHeight: "20px",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Project</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Farm Ledger (FRM)</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "16px",
                fontSize: "14px",
                lineHeight: "20px",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Repository</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--ink)", textAlign: "right" }}>
                pinebrook/farm-ledger
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                gap: "16px",
                fontSize: "14px",
                lineHeight: "20px",
              }}
            >
              <span style={{ color: "var(--text-muted)" }}>Customer admin</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>Not set</span>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", paddingTop: "8px", borderTop: "1px solid var(--rule)" }}>
              <Button variant="primary">Create Organisation</Button>
              <Link
                href="/customers"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  minHeight: "40px",
                  padding: "0 24px",
                  border: "1px solid var(--edge)",
                  borderRadius: "var(--radius-lg)",
                  textDecoration: "none",
                  font: "500 14px/20px var(--font-sans)",
                  color: "var(--ink)",
                }}
              >
                Cancel
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
