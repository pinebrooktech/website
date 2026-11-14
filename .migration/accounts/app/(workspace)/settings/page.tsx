import { Button } from "@/components/Button";

export const metadata = { title: "Organisation settings" };

export default function SettingsPage() {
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
          <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>Admin</span>
          <h1 style={{ margin: "0", font: "700 30px/36px var(--font-display)", color: "var(--ink)" }}>
            Organisation <span style={{ color: "var(--accent-text)" }}>settings.</span>
          </h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px" }}>
          <Button variant="outline">Discard</Button>
          <Button variant="primary">Save Changes</Button>
        </div>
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
                <label htmlFor="g-name" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Name
                </label>
                <input
                  id="g-name"
                  type="text"
                  defaultValue="PineBrook Technologies"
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
                <label htmlFor="g-legal" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Legal name
                </label>
                <input
                  id="g-legal"
                  type="text"
                  defaultValue=""
                  placeholder="[LEGAL NAME]"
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
                <label htmlFor="g-gst" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  GSTIN
                </label>
                <input
                  id="g-gst"
                  type="text"
                  defaultValue=""
                  placeholder="[GSTIN]"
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
                <label htmlFor="g-addr" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Address
                </label>
                <input
                  id="g-addr"
                  type="text"
                  defaultValue="Dehradun, Uttarakhand"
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Working time</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="g-tz" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Time zone
                </label>
                <select
                  id="g-tz"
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
                  <option>Asia/Kolkata (IST)</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="g-week" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Week starts on
                </label>
                <select
                  id="g-week"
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
                  <option>Monday</option>
                  <option>Sunday</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="g-hours" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Working hours
                </label>
                <select
                  id="g-hours"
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
                  <option>10:00 to 18:30</option>
                </select>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="g-hol" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Holiday calendar
                </label>
                <select
                  id="g-hol"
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
                  <option>India, Uttarakhand</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0 24px" }}>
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
                Mon
              </label>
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
                Tue
              </label>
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
                Wed
              </label>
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
                Thu
              </label>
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
                Fri
              </label>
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
                <input type="checkbox" style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                Sat
              </label>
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
                <input type="checkbox" style={{ flexShrink: 0, width: "20px", height: "20px", accentColor: "var(--primary)" }} />
                Sun
              </label>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Customer portal</h2>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "16px" }}>
              <img src="/logo.png" alt="PineBrook mark" style={{ width: "64px", height: "64px" }} />
              <Button variant="outline">Replace Logo</Button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "16px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
                <label htmlFor="g-pdom" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Portal domain
                </label>
                <input
                  id="g-pdom"
                  type="text"
                  defaultValue="portal.pinebrook.example"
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
                <label htmlFor="g-sdom" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Status page domain
                </label>
                <input
                  id="g-sdom"
                  type="text"
                  defaultValue="status.pinebrook.example"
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
                <label htmlFor="g-sup" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Support email
                </label>
                <input
                  id="g-sup"
                  type="text"
                  defaultValue="it@pinebrooktechnologies.com"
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
                <label htmlFor="g-lang" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                  Language
                </label>
                <select
                  id="g-lang"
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
                  <option>English (India)</option>
                  <option>Hindi</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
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
                Customers can raise requests from the portal
              </label>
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
                Show the status page link in the portal
              </label>
            </div>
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
              border: "1px solid var(--edge)",
              borderRadius: "var(--radius-2xl)",
            }}
          >
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Email</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="g-from" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Send from
              </label>
              <input
                id="g-from"
                type="text"
                defaultValue="no-reply@pinebrook.example"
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
              <label htmlFor="g-reply" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Reply to
              </label>
              <input
                id="g-reply"
                type="text"
                defaultValue="it@pinebrooktechnologies.com"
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
              <span style={{ color: "var(--text-muted)" }}>Domain verification</span>
              <span style={{ color: "var(--ink)", textAlign: "right" }}>SPF and DKIM pass</span>
            </div>
            <div>
              <Button variant="outline">Send Test Email</Button>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Issue keys and defaults</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="g-col" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Default board columns
              </label>
              <select
                id="g-col"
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
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", minWidth: "0" }}>
              <label htmlFor="g-sprint" style={{ font: "500 14px/20px var(--font-sans)", color: "var(--ink)" }}>
                Sprint length
              </label>
              <select
                id="g-sprint"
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
                <option>2 weeks</option>
                <option>1 week</option>
                <option>3 weeks</option>
              </select>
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
              New issues are hidden from customers
            </label>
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
            <h2 style={{ margin: "0", font: "600 20px/27.5px var(--font-display)", color: "var(--ink)" }}>Export</h2>
            <span style={{ font: "400 14px/20px var(--font-sans)", color: "var(--text-muted)" }}>
              Projects, issues, members and audit log as CSV.
            </span>
            <div>
              <Button variant="outline">Request Export</Button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
