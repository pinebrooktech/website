import { Denied } from "@/components/Page";
import { dpdpaViewer } from "@/lib/dpdpa/access";
import { pageAccess } from "@/lib/session";
import { ClientScans } from "./Client";
import { GuestReadiness } from "./Guest";
import { TeamScans } from "./Team";

export const metadata = { title: "DPDP readiness" };
export const dynamic = "force-dynamic";

export type DpdpaSearch = {
  error?: string;
  saved?: string;
  check?: string;
  new?: string;
  organisation?: string;
  result?: string;
  site?: string;
  cursor?: string;
};

/** One address, three screens: the guest readiness check, a client's own scans, or every scan for the team. */
export default async function DpdpaPage({ searchParams }: { searchParams: Promise<DpdpaSearch> }) {
  const { user, allowed } = await pageAccess("dpdpa", "/dpdpa");
  if (!allowed) return <Denied title="DPDP" accent="readiness." />;
  const viewer = dpdpaViewer(user!);
  const search = await searchParams;
  if (viewer.tier === "team") return <TeamScans viewer={viewer} search={search} />;
  if (viewer.tier === "client") return <ClientScans viewer={viewer} search={search} />;
  return <GuestReadiness viewer={viewer} search={search} />;
}
