import { Check, Headset } from "lucide-react";
import Link from "next/link";
import { Denied, Page } from "@/components/app/Page";
import { isTeam } from "@/lib/access";
import { PACKS, type Pack } from "@/lib/dpdpa/guest-content";
import { enabledPacks } from "@/lib/dpdpa/pack-request";
import { appPath } from "@/lib/paths";
import { pageAccess } from "@/lib/session";

export const metadata = { title: "Packs" };
export const dynamic = "force-dynamic";

const SCAN = appPath("/readiness");
const FIRST_POINTS = 3;

const requestPath = (slug: string) => appPath(`/services?request=dpdpa-compliance&pack=${slug}#request`);

function Point({ point }: { point: Pack["points"][number] }) {
  return (
    <li>
      <Check className="pk__tick" aria-hidden="true" />
      <span>
        <strong>{point.title}</strong> {point.text}
      </span>
    </li>
  );
}

function PackCard({ pack, enabled }: { pack: Pack; enabled: boolean }) {
  const shown = pack.points.slice(0, FIRST_POINTS);
  const more = pack.points.slice(FIRST_POINTS);
  return (
    <article className={pack.badge ? "pk__card pk__card--featured" : "pk__card"} data-pack={pack.slug} aria-labelledby={`pack-${pack.slug}`}>
      {pack.badge ? <p className="pk__badge">{pack.badge}</p> : null}
      <h2 id={`pack-${pack.slug}`} className="pk__name">
        {pack.name}
      </h2>
      <p className="pk__line">{pack.line}</p>
      <div className="pk__cost">
        <p className="pk__price">{pack.kind}</p>
        <p className="pk__scope">{pack.scope}</p>
      </div>
      {enabled ? (
        <p className="pk__enabled">
          <Check aria-hidden="true" />
          Enabled
        </p>
      ) : (
        <>
          <Link href={requestPath(pack.slug)} className="pk__btn" aria-label={`Unlock Access for ${pack.name}`}>
            Unlock Access
          </Link>
          <label className="pk__pick">
            <input type="checkbox" name="pack" value={pack.slug} />
            Add to request
          </label>
        </>
      )}
      <p className="pk__label">{pack.includes ? `Everything in ${pack.includes}, and:` : "What's included"}</p>
      <ul className="pk__list">
        {shown.map((point) => (
          <Point key={point.title} point={point} />
        ))}
      </ul>
      {more.length ? (
        <details className="pk__more">
          <summary>Show {more.length} more</summary>
          <ul className="pk__list">
            {more.map((point) => (
              <Point key={point.title} point={point} />
            ))}
          </ul>
        </details>
      ) : null}
    </article>
  );
}

export default async function PacksPage() {
  const { user, allowed } = await pageAccess("packs", appPath("/packs"));
  if (!allowed) return <Denied title="DPDPA" accent="Packs" />;
  const enabled = isTeam(user!.role) ? new Set(PACKS.map((pack) => pack.slug)) : enabledPacks(user!.organisationPacks);
  const core = PACKS.filter((pack) => pack.group === "core");
  const addons = PACKS.filter((pack) => pack.group === "addon");
  return (
    <Page title="DPDPA" accent="Packs" lead="Start free with the readiness check and a website scan. Then pick the pack that fits, and we scope it with you.">
      <p className="pk__intro">
        Not sure yet? <Link href={SCAN}>Run the free readiness check</Link>.
      </p>
      <form action={appPath("/services")} method="get" className="pk__form">
        <input type="hidden" name="request" value="dpdpa-compliance" />
        <section className="pk" aria-label="Core packs">
          {core.map((pack) => (
            <PackCard key={pack.slug} pack={pack} enabled={enabled.has(pack.slug)} />
          ))}
        </section>
        <section className="pk__addons" aria-labelledby="pk-addons">
          <h2 id="pk-addons" className="pk__heading">
            Add-ons for specific organisations
          </h2>
          <div className="pk">
            {addons.map((pack) => (
              <PackCard key={pack.slug} pack={pack} enabled={enabled.has(pack.slug)} />
            ))}
          </div>
        </section>
        <div className="pk__support">
          <Headset aria-hidden="true" />
          <div>
            <p className="pk__support-title">Priority support</p>
            <p className="pk__support-text">Book a call with a PineBrook expert about one of your scan reports. Available to customers on the Full plan.</p>
          </div>
        </div>
        {enabled.size < PACKS.length ? (
          <button type="submit" className="pk__send">
            Request selected packs
          </button>
        ) : null}
      </form>
    </Page>
  );
}
