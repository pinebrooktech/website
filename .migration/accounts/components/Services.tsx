import { READINESS_AREAS, SITE, SOLUTIONS } from "@/lib/services/catalogue";

function Icon({ d }: { d: string }) {
  return (
    <svg aria-hidden width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/** PineBrook's services in two grids: the ten solutions from the website's landing page, and the ten DPDPA readiness areas. */
export function Services() {
  return (
    <>
      <section aria-labelledby="solutions" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h2 id="solutions" style={{ margin: 0, font: "var(--text-h4)", color: "var(--ink)" }}>
            Great strategies need <span style={{ color: "var(--accent-text)" }}>great execution.</span>
          </h2>
          <p style={{ margin: 0, font: "var(--text-body-sm)", color: "var(--text-muted)" }}>
            PineBrook turns strategy into results through technology, modernization, and operational excellence. Open a card for how we solve it.
          </p>
        </div>
        <ul className="svc-grid">
          {SOLUTIONS.map((item) => (
            <li key={item.title}>
              <details className="svc-card">
                <summary>
                  <span className="svc-icon">
                    <Icon d={item.icon} />
                  </span>
                  <span className="svc-title">{item.title}</span>
                  <span className="svc-desc">{item.description}</span>
                  <span className="svc-more">Explore solution ›</span>
                </summary>
                <p className="svc-body">{item.solution}</p>
                <a className="svc-link" href={item.href ?? `${SITE}/contact`} target="_blank" rel="noopener noreferrer">
                  {item.href ? "DPDPA services" : "Talk to PineBrook"}
                </a>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="readiness" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <h2 id="readiness" style={{ margin: 0, font: "var(--text-h4)", color: "var(--ink)" }}>
            DPDPA readiness, <span style={{ color: "var(--accent-text)" }}>ten areas.</span>
          </h2>
          <p style={{ margin: 0, font: "var(--text-body-sm)", color: "var(--text-muted)" }}>
            The areas our readiness assessment scores, with each one&apos;s share of the score.{" "}
            <a href={`${SITE}/dpdpa/readiness`} target="_blank" rel="noopener noreferrer">
              Take the assessment
            </a>
          </p>
        </div>
        <ol className="svc-grid svc-grid--areas">
          {READINESS_AREAS.map((area, index) => (
            <li key={area.name}>
              <details className="svc-card">
                <summary>
                  <span className="svc-num">{String(index + 1).padStart(2, "0")}</span>
                  <span className="svc-title">{area.name}</span>
                  <span className="svc-desc">
                    {area.weight}% of the score{area.children ? ", where children may use the service" : ""}
                  </span>
                  <span className="svc-more">What we check ›</span>
                </summary>
                <ul className="svc-body">
                  {area.questions.map((question) => (
                    <li key={question}>{question}</li>
                  ))}
                </ul>
                <p className="svc-body">
                  <strong>Fix:</strong> {area.fix}
                </p>
              </details>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
