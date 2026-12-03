import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/app/Button";
import { Disclaimer } from "@/components/app/dpdpa";
import { FullAccess } from "@/components/app/FullAccess";
import { Denied, Flash, Page } from "@/components/app/Page";
import { card, row } from "@/components/app/parts";
import { GUEST_FREE_SCANS, dpdpaViewer } from "@/lib/dpdpa/access";
import { dpdpaConfigured, scansEnabled } from "@/lib/dpdpa/client";
import { scansUsed } from "@/lib/dpdpa/runs";
import { listOrganisations } from "@/lib/iam";
import { queryFor } from "@/lib/queries";
import { ACCESS_LINK } from "@/lib/queries-links";
import { allows, currentUser, pageAccess } from "@/lib/session";
import { startDpdpaScan } from "../actions";
import { appPath } from "@/lib/paths";

export const metadata = { title: "New DPDPA scan" };
export const dynamic = "force-dynamic";

export default async function NewScanPage({ searchParams }: { searchParams: Promise<{ error?: string; url?: string; organisation?: string }> }) {
  const [person, { error, url = "", organisation = "" }] = await Promise.all([currentUser(), searchParams]);
  // Someone with no scanner but the readiness check goes there.
  if (person && !allows(person, "dpdpa.scan") && allows(person, "readiness")) redirect(appPath("/readiness"));
  const { user, allowed } = await pageAccess("dpdpa.scan", appPath("/dpdpa/new"));
  if (!allowed) return <Denied title="Scan a" accent="website." />;
  const viewer = dpdpaViewer(user!);
  const team = viewer.tier === "team";
  const guest = viewer.tier === "guest";
  // The access request is a read only a guest who is out of scans uses, and it does not depend on the count, so it goes out with the rest.
  const [organisations, enabled, used, request] = await Promise.all([
    team ? listOrganisations() : Promise.resolve([]),
    dpdpaConfigured ? scansEnabled() : Promise.resolve(false),
    guest ? scansUsed(viewer.email) : Promise.resolve(0),
    guest ? queryFor(ACCESS_LINK, viewer.email) : Promise.resolve(null),
  ]);
  // Only a guest's scans are counted. Clients and the team have none to run out of.
  const left = Math.max(0, GUEST_FREE_SCANS - used);
  const blocked = !enabled || (guest && left === 0);
  const help = guest && left === 0 ? request : null;

  return (
    <Page
      title="Scan a"
      accent="website."
      actions={
        <Link href={appPath("/dpdpa")} className="pb-btn pb-btn--outline pb-btn--md" style={{ textDecoration: "none" }}>
          {team ? "All Scans" : guest ? "Free Scans" : "Your Scans"}
        </Link>
      }
    >
      <Flash
        error={
          error ??
          (!dpdpaConfigured ? "The scanner is not connected yet. An admin needs to set DPDP_API_URL and DPDP_API_AUTH_SECRET." : !enabled ? "The scanner is not taking new scans right now. Try again later." : undefined)
        }
      />
      <div className="dp-main" style={{ maxWidth: 720 }}>
        <form action={startDpdpaScan} style={{ ...card, gap: 20 }} aria-label="New scan">
          <label className="form-field">
            Website address
            <input name="url" type="text" required defaultValue={url} inputMode="url" placeholder="https://www.example.com" className="input" style={{ minHeight: 44, fontFamily: "var(--font-mono)" }} />
          </label>
          {team ? (
            <label className="form-field">
              Organisation
              <select name="organisation" defaultValue={organisation || "none"} className="input" style={{ minHeight: 44 }}>
                {organisations.map((entry) => (
                  <option key={entry.id} value={entry.id}>
                    {entry.name}
                  </option>
                ))}
                <option value="none">No organisation</option>
              </select>
            </label>
          ) : null}
          <fieldset className="question" style={{ borderTop: 0, paddingTop: 0 }}>
            <legend>Does this website collect children&apos;s data?</legend>
            <div className="seg">
              {[
                ["yes", "Yes"],
                ["no", "No"],
                ["unsure", "Not sure"],
              ].map(([value, text]) => (
                <label key={value}>
                  <input type="radio" name="children" value={value} required />
                  <span>{text}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <label style={{ display: "flex", alignItems: "flex-start", gap: 12, minHeight: 44, font: "500 14px/20px var(--font-sans)", color: "var(--ink)", cursor: "pointer" }}>
            <input type="checkbox" name="attest" required style={{ width: 20, height: 20, margin: 0, flexShrink: 0, accentColor: "var(--primary)" }} />
            I&apos;m authorised to assess this website
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 16, ...row, paddingTop: 20 }}>
            <Button type="submit" disabled={blocked}>
              Start Scan
            </Button>
            <span style={{ flex: "1 1 240px", font: "var(--text-body-sm)", color: "var(--ink)" }}>
              {guest
                ? left === 0
                  ? `You have used your ${GUEST_FREE_SCANS} free scans. Past results stay open.`
                  : `${left} of ${GUEST_FREE_SCANS} free scans left.`
                : null}
            </span>
          </div>
        </form>
        {guest && left === 0 ? <FullAccess query={help} from={appPath("/dpdpa")} title="Free scans used. Get full access" /> : null}
        <Disclaimer />
      </div>
    </Page>
  );
}
