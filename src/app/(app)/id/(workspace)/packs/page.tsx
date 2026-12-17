import { Denied, Page } from "@/components/app/Page";
import { PACKS } from "@/lib/dpdpa/guest-content";
import { appPath } from "@/lib/paths";
import { pageAccess } from "@/lib/session";

export const metadata = { title: "Packs" };
export const dynamic = "force-dynamic";

export default async function PacksPage() {
  const { allowed } = await pageAccess("packs", appPath("/packs"));
  if (!allowed) return <Denied title="DPDPA" accent="packs." />;
  return (
    <Page title="DPDPA" accent="packs." lead="Pick the help that fits. Subscriptions open soon.">
      <section className="xp" aria-label="Packs">
        {PACKS.map((pack) => (
          <article key={pack.slug} className="xp__row" data-pack={pack.slug}>
            <span className="xp__avatar" aria-hidden="true">
              {pack.name[0]}
            </span>
            <div className="xp__body">
              <header className="xp__head">
                <h2 className="xp__name">{pack.name}</h2>
                <span className="xp__meta">PineBrook</span>
              </header>
              <p className="xp__text">{pack.line}</p>
              <ul className="xp__list">
                {pack.points.map((point) => (
                  <li key={point.title}>
                    <strong>{point.title}</strong> {point.text}
                  </li>
                ))}
              </ul>
              <button type="button" className="xp__btn" disabled aria-label={`${pack.name}: coming soon`}>
                Coming soon!
              </button>
            </div>
          </article>
        ))}
      </section>
    </Page>
  );
}
