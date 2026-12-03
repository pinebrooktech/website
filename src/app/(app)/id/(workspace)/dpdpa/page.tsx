import { redirect } from "next/navigation";
import { Denied } from "@/components/app/Page";
import { dpdpaViewer } from "@/lib/dpdpa/access";
import { allows, currentUser, pageAccess } from "@/lib/session";
import { ClientScans } from "./Client";
import { GuestScans } from "./Guest";
import { TeamScans } from "./Team";
import { appPath } from "@/lib/paths";

export const metadata = { title: "Website scan" };
export const dynamic = "force-dynamic";

export type DpdpaSearch = {
  error?: string;
  saved?: string;
  organisation?: string;
  result?: string;
  site?: string;
  cursor?: string;
  /** Left by old links to a guest's readiness check, which has its own address now. */
  check?: string;
};

/** The DPDPA scanner: a guest's free scans, a client's own scans, or every scan for the team. Readiness is a separate service at /readiness. */
export default async function DpdpaPage({ searchParams }: { searchParams: Promise<DpdpaSearch> }) {
  // Both are cheap and independent; currentUser is cached for the request, so pageAccess below reuses it.
  const [search, person] = await Promise.all([searchParams, currentUser()]);
  if (person && !allows(person, "dpdpa.scan") && allows(person, "readiness")) {
    redirect(search.check ? appPath(`/readiness?${new URLSearchParams({ check: search.check })}`) : appPath("/readiness"));
  }
  const { user, allowed } = await pageAccess("dpdpa.scan", appPath("/dpdpa"));
  if (!allowed) return <Denied title="DPDPA" accent="scanner." />;
  const viewer = dpdpaViewer(user!);
  if (viewer.tier === "guest") return <GuestScans viewer={viewer} search={search} />;
  return viewer.tier === "team" ? <TeamScans viewer={viewer} search={search} /> : <ClientScans viewer={viewer} search={search} />;
}
