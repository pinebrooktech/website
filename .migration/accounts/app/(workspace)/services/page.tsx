import Link from "next/link";
import { Denied, Flash, Page } from "@/components/Page";
import { RequestForm, RequestList, ServiceTiles } from "@/components/Services";
import { card, cardHead, h2, muted } from "@/components/parts";
import { dpdpaViewer } from "@/lib/dpdpa/access";
import { countQueries, listMine } from "@/lib/queries";
import { hrefOf } from "@/lib/queries-links";
import { allows, pageAccess } from "@/lib/session";

export const metadata = { title: "Services" };
export const dynamic = "force-dynamic";

type Search = { request?: string; sent?: string; error?: string };

/** PineBrook's ten services, a request form, and every request the person has sent with its status and reply. */
export default async function ServicesPage({ searchParams }: { searchParams: Promise<Search> }) {
  const { user, allowed } = await pageAccess("services", "/services");
  if (!allowed) return <Denied title="Our" accent="services." />;
  const search = await searchParams;
  const tier = dpdpaViewer(user!).tier;
  const team = allows(user, "queries");
  const [mine, counts] = await Promise.all([listMine(user!.email, 50), team ? countQueries() : Promise.resolve(null)]);
  const hrefs = await Promise.all(mine.map((query) => hrefOf(query.link, tier)));

  return (
    <Page
      title="Our"
      accent="services."
      lead="Ten ways PineBrook helps. Request any of them, or describe something else, and follow each request here: its status and the team's reply."
      actions={
        <a href="/services?request=something-else#request" className="pb-btn pb-btn--primary pb-btn--md" style={{ textDecoration: "none" }}>
          Share a Requirement
        </a>
      }
    >
      {team && counts ? (
        <p className="notice notice--ok">
          {counts.fresh} new and {counts.open} open requests from everyone are in <Link href="/queries">Queries</Link>.
        </p>
      ) : null}

      <section aria-label="Services">
        <ServiceTiles chosen={search.request} />
      </section>

      <section id="request" style={card} aria-labelledby="request-title">
        <div style={cardHead}>
          <h2 id="request-title" style={h2}>
            Send a request
          </h2>
        </div>
        <Flash error={search.error} />
        <RequestForm chosen={search.request} organisation={user!.organisationName ?? ""} />
      </section>

      <section id="requests" style={card} aria-labelledby="requests-title">
        <div style={cardHead}>
          <h2 id="requests-title" style={h2}>
            Your requests
          </h2>
          <span style={muted}>{mine.length ? `${mine.filter((query) => query.status === "new" || query.status === "progress").length} open` : ""}</span>
        </div>
        <Flash saved={search.sent ? `Sent. ${search.sent} is with the PineBrook team; follow it here.` : undefined} />
        {mine.length ? (
          <RequestList queries={mine} hrefs={hrefs} />
        ) : (
          <p style={{ margin: 0, ...muted }}>Nothing yet. Requests you send here, and help you ask for from a DPDPA check or report, show up with their status.</p>
        )}
      </section>
    </Page>
  );
}
