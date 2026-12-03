import type { Metadata } from "next";
import { Badge, Band, Button, Card, Checkbox, Chip, Field, GlassPanel, Input, SectionHeading, Segmented, Select, StatusDot, Textarea } from "@/components/ui";
import { Interactive } from "./Interactive";

// Development only: next.config.ts lists "dev.tsx" as a page extension outside production, so this route does not exist in a build.
export const metadata: Metadata = { title: "UI gallery", robots: { index: false, follow: false } };

const label: React.CSSProperties = { margin: 0, font: "500 12px/16px var(--font-mono)", letterSpacing: "0.05em", textTransform: "uppercase", color: "var(--text-muted)" };
const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" };
const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24, alignItems: "start" };

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
      <p style={label}>{title}</p>
      {children}
    </div>
  );
}

function Everything({ scope }: { scope: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 48 }}>
      <SectionHeading as="h2" title="Slate glass," accent="editorial." lead="One set of primitives for the website and the workspace." eyebrow={`Scope: ${scope}`} />

      <Group title="SectionHeading: display, section, sub">
        <SectionHeading as="h1" title="Privacy that ships" accent="on time." />
        <SectionHeading as="h2" title="Numbered rules and" accent="calm bands." lead="Lead text sits under the heading at 18px." align="start" />
        <SectionHeading as="h3" title="Sub heading" />
      </Group>

      <Group title="Button: variant x size x state">
        {(["primary", "secondary", "ghost"] as const).map((v) => (
          <div key={v} style={row}>
            <Button variant={v}>Get in Touch</Button>
            <Button variant={v} size="lg">Start the Readiness Check</Button>
            <Button variant={v} disabled>Disabled</Button>
            <Button variant={v} href="#top">As a Link</Button>
            <Button variant={v} icon={<span>+</span>}>With Icon</Button>
          </div>
        ))}
      </Group>

      <Group title="Card and GlassPanel">
        <div style={grid}>
          <Card><strong>Card</strong><p style={{ margin: "8px 0 0", color: "var(--text-muted)" }}>Glass at radius 16px.</p></Card>
          <Card interactive as="a" href="#top" style={{ textDecoration: "none", color: "inherit" }}><strong>Interactive card</strong><p style={{ margin: "8px 0 0", color: "var(--text-muted)" }}>Lifts on hover.</p></Card>
          <GlassPanel><strong>GlassPanel</strong><p style={{ margin: "8px 0 0", color: "var(--text-muted)" }}>Radius 24px, more padding.</p></GlassPanel>
        </div>
      </Group>

      <Group title="Field, Input, Textarea, Select, Checkbox, Segmented">
        <div style={grid}>
          <Input label="Name" placeholder="Asha Rao" hint="As on your invoices." />
          <Input label="Email" type="email" defaultValue="asha@" error="Enter a full email address." />
          <Input label="Disabled" disabled defaultValue="Read only" />
          <Input label="Large" size="lg" placeholder="48px tall" />
          <Select label="Sector" defaultValue="fin"><option value="fin">Financial services</option><option value="health">Healthcare</option></Select>
          <Select label="Select with error" error="Choose a sector." defaultValue=""><option value="" disabled>Choose</option><option>Retail</option></Select>
          <Textarea label="Message" placeholder="What are you trying to fix?" />
          <Field label="Field with a custom control" hint="Any control can take the spread props.">
            {(c) => <input className="ui-input" {...c} placeholder="Custom" />}
          </Field>
        </div>
        <div style={row}>
          <Checkbox label="Remember me" name={`${scope}-a`} />
          <Checkbox label="Checked" name={`${scope}-b`} defaultChecked />
          <Checkbox label="Disabled" name={`${scope}-c`} disabled />
          <Segmented name={`${scope}-seg`} label="Plan" defaultValue="team" options={[{ value: "solo", label: "Solo" }, { value: "team", label: "Team" }, { value: "org", label: "Organisation" }, { value: "x", label: "Locked", disabled: true }]} />
        </div>
      </Group>

      <Group title="Badge, StatusDot, Chip">
        <div style={row}>
          <Badge>Neutral</Badge><Badge tone="primary">Primary</Badge><Badge tone="ok">Compliant</Badge><Badge tone="warn">Review</Badge><Badge tone="bad">Gap</Badge><Badge tone="info">Info</Badge>
        </div>
        <div style={row}>
          {(["neutral", "ok", "warn", "bad", "info"] as const).map((t) => (
            <span key={t} style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><StatusDot tone={t} />{t}</span>
          ))}
          <StatusDot tone="ok" label="Up" />
        </div>
        <div style={row}>
          <Chip>Default</Chip><Chip selected>Selected</Chip><Chip href="#top">As a link</Chip><Chip href="#top" selected>Current link</Chip><Chip disabled>Disabled</Chip>
        </div>
      </Group>

      <Group title="Dialog, Toast, controlled Segmented">
        <Interactive scope={scope} />
      </Group>
    </div>
  );
}

export default function Gallery() {
  return (
    <div id="top" style={{ background: "var(--backdrop), var(--slate-100)", color: "var(--text)", fontFamily: "var(--font-sans)", paddingTop: 72 }}>
      <Band tone="light"><Everything scope="light" /></Band>
      <Band tone="dark"><Everything scope="dark" /></Band>
    </div>
  );
}
