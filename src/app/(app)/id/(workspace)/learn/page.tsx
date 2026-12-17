import { Denied, Page } from "@/components/app/Page";
import { QUESTIONS, SOURCES, TERMS } from "@/lib/dpdpa/guest-content";
import { appPath } from "@/lib/paths";
import { pageAccess } from "@/lib/session";

export const metadata = { title: "About the DPDPA" };
export const dynamic = "force-dynamic";

export default async function LearnPage() {
  const { allowed } = await pageAccess("learn", appPath("/learn"));
  if (!allowed) return <Denied title="About the" accent="DPDPA." />;
  return (
    <Page title="About the" accent="DPDPA." lead="Plain answers, the terms you will hear and where the law is published.">
      <nav className="xp__tabs" aria-label="On this page">
        <a href="#questions">Questions</a>
        <a href="#terms">Terms</a>
        <a href="#sources">Sources</a>
      </nav>
      <section className="xp" id="questions" aria-label="Questions">
        {QUESTIONS.map((item) => (
          <details key={item.q} className="xp__row xp__ask">
            <summary>
              <span className="xp__name">{item.q}</span>
              <span className="xp__text">{item.a}</span>
            </summary>
            <p className="xp__text xp__more">{item.more}</p>
          </details>
        ))}
      </section>
      <section className="xp" id="terms" aria-label="Terms">
        {TERMS.map((item) => (
          <div key={item.term} className="xp__row xp__term">
            <strong className="xp__name">{item.term}</strong>
            <span className="xp__text">{item.meaning}</span>
          </div>
        ))}
      </section>
      <section className="xp" id="sources" aria-label="Sources">
        {SOURCES.map((item) => (
          <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer" className="xp__row xp__source">
            <span className="xp__name">{item.title}</span>
            <span className="xp__meta">Opens in a new tab</span>
          </a>
        ))}
      </section>
    </Page>
  );
}
