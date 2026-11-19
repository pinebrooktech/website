import Link from "next/link";
import { Disclaimer } from "@/components/dpdpa";
import { Denied, Page } from "@/components/Page";
import { card, h2, muted, row } from "@/components/parts";
import { dpdpaViewer } from "@/lib/dpdpa/access";
import { ScannerError, getControls, getLaw } from "@/lib/dpdpa/client";
import { AREAS, CATEGORY, type ControlDefinition, type LawExcerpt } from "@/lib/dpdpa/types";
import { pageAccess } from "@/lib/session";

export const metadata = { title: "What we check" };
export const dynamic = "force-dynamic";

const SEVERITY = { high: "High", medium: "Medium", low: "Low" } as const;
const date = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

/** The scanner's catalogue: each control, the obligation behind it and the text of the law. Clients and the team. */
export default async function LawPage() {
  const { user, allowed } = await pageAccess("dpdpa.scan", "/dpdpa/law");
  if (!allowed) return <Denied title="What we" accent="check." />;
  const viewer = dpdpaViewer(user!);
  let controls: ControlDefinition[];
  let law: Map<string, LawExcerpt>;
  try {
    controls = await getControls(viewer.caller);
    law = await getLaw(viewer.caller, controls.flatMap((control) => control.references)).catch(() => new Map());
  } catch (failure) {
    if (!(failure instanceof ScannerError)) throw failure;
    return <Page title="What we" accent="check." lead={failure.message} />;
  }
  const order = [...AREAS.map((area) => area.key), ...new Set(controls.map((control) => control.category))];
  const categories = [...new Set(order)].filter((category) => controls.some((control) => control.category === category));

  return (
    <Page
      title="What we"
      accent="check."
      lead="Each control maps one obligation in the DPDP Act, 2023 or the DPDP Rules, 2025 to something the scanner can observe on a website. Open a reference to read the law."
      actions={
        <Link href="/dpdpa" className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
          {viewer.tier === "team" ? "All Scans" : "Your Scans"}
        </Link>
      }
    >
      {categories.map((category) => (
        <section key={category} style={{ ...card, gap: 8 }} aria-labelledby={`cat-${category}`} data-category={category}>
          <h2 id={`cat-${category}`} style={h2}>
            {AREAS.find((area) => area.key === category)?.name ?? CATEGORY[category] ?? category}
          </h2>
          {controls
            .filter((control) => control.category === category)
            .map((control) => (
              <article key={control.id} data-control={control.id} style={{ display: "flex", flexDirection: "column", gap: 4, ...row }}>
                <span style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 12px" }}>
                  <span style={{ font: "500 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>{control.id}</span>
                  <span style={{ font: "600 15px/22px var(--font-sans)", color: "var(--ink)" }}>{control.title}</span>
                  <span style={muted}>{SEVERITY[control.severity]}</span>
                </span>
                <span style={muted}>{control.why}</span>
                <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>Applies from {date(control.in_force_from)}</span>
                {control.references.map((ref) => {
                  const excerpt = law.get(ref);
                  return excerpt?.text ? (
                    <details key={ref} className="dp-law">
                      <summary>
                        {ref}
                        {excerpt.heading ? `: ${excerpt.heading}` : ""}
                      </summary>
                      <p>{excerpt.text}</p>
                    </details>
                  ) : (
                    <span key={ref} style={{ font: "400 13px/20px var(--font-mono)", color: "var(--text-muted)" }}>
                      {ref}
                    </span>
                  );
                })}
              </article>
            ))}
        </section>
      ))}
      <Disclaimer />
    </Page>
  );
}
