import { Check } from "lucide-react";
import Link from "next/link";
import { Denied, Page } from "@/components/app/Page";
import { PACKS } from "@/lib/dpdpa/guest-content";
import { appPath } from "@/lib/paths";
import { pageAccess } from "@/lib/session";

export const metadata = { title: "Packs" };
export const dynamic = "force-dynamic";

const REQUEST = appPath("/services?request=dpdpa-compliance#request");

export default async function PacksPage() {
  const { allowed } = await pageAccess("packs", appPath("/packs"));
  if (!allowed) return <Denied title="DPDPA" accent="packs." />;
  return (
    <Page title="DPDPA" accent="packs." lead="Start free with the readiness check and a website scan. Then pick the pack that fits, and we scope it with you.">
      <section className="pk" aria-label="Packs">
        {PACKS.map((pack) => (
          <article key={pack.slug} className="pk__card" data-pack={pack.slug} aria-labelledby={`pack-${pack.slug}`}>
            <p className="pk__step">{pack.kind}</p>
            <h2 id={`pack-${pack.slug}`} className="pk__name">
              {pack.name}
            </h2>
            <p className="pk__line">{pack.line}</p>
            <p className="pk__price">{pack.price}</p>
            <Link href={REQUEST} className="pk__btn">
              Talk to us
            </Link>
            <p className="pk__label">What&apos;s included</p>
            <ul className="pk__list">
              {pack.points.map((point) => (
                <li key={point.title}>
                  <Check className="pk__tick" aria-hidden="true" />
                  <span>
                    <strong>{point.title}</strong> {point.text}
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </Page>
  );
}
