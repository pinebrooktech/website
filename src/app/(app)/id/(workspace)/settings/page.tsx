import { notFound } from "next/navigation";
import { Button, Card, Checkbox } from "@/components/ui";
import { Flash, Page } from "@/components/app/Page";
import { h2, muted } from "@/components/app/parts";
import { MODULES, MODULE_IDS, ROLE_NAME, isAlwaysOn } from "@/lib/access";
import { configured } from "@/lib/db";
import { moduleHistory } from "@/lib/modules";
import { allows, currentUser, pageAccess } from "@/lib/session";
import { saveModuleSettings } from "./actions";
import { appPath } from "@/lib/paths";

// The title is for the people who can open the page. A fixed title would be sent with the 404 as well and give the page away.
export async function generateMetadata() {
  return configured && allows(await currentUser(), "settings") ? { title: "Settings" } : {};
}

export const dynamic = "force-dynamic";

const ZONE = process.env.APP_TIMEZONE ?? "Asia/Kolkata";
const stamp = (at: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(at);

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const { user, allowed } = await pageAccess("settings", appPath("/settings"));
  // Settings are for supers alone. To everyone else the page is not there at all: the same 404 as an address that
  // does not exist, with no screen that says so and no title. pageAccess has already logged the refusal.
  if (!allowed) notFound();
  const [{ saved, error }, history] = await Promise.all([searchParams, moduleHistory()]);
  const modules = user!.modules;

  return (
    <Page
      title="Settings"
      actions={
        <Button type="submit" form="modules-form">
          Save Modules
        </Button>
      }
      lead="Turn parts of PineBrook Accounts on or off, for everyone or for some roles. A change applies on each person's next click, and is in the audit log. Home, your account, People and access, the Audit log and Settings are always on."
    >
      <Flash saved={saved} error={error} />
      <Card as="form" className="stack" id="modules-form" action={saveModuleSettings}  aria-labelledby="modules">
        <h2 id="modules" style={h2}>
          Modules
        </h2>
        <p style={{ margin: 0, ...muted }}>
          A module that is off leaves the menu and its pages say so. Untick a role to hide a module from that role only. A role can never get more than it has
          today: guests never see Workflow, for example. Supers follow Admins.
        </p>
        {MODULE_IDS.map((id) => {
          const info = MODULES[id];
          const setting = modules[id];
          const changed = history.get(id);
          if (isAlwaysOn(id)) {
            return (
              <div key={id} className="module-row" data-module={id} data-off="false">
                <div style={{ flex: "1 1 280px", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                  <strong style={{ font: "600 14px/20px var(--font-sans)", color: "var(--ink)" }}>{info.name}</strong>
                  <span style={muted}>{info.note}</span>
                </div>
              </div>
            );
          }
          return (
            <div key={id} className="module-row" data-module={id} data-off={!setting.enabled}>
              <div style={{ flex: "1 1 280px", minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                <label className="switch">
                  <input type="checkbox" name={`${id}.enabled`} defaultChecked={setting.enabled} role="switch" />
                  <i aria-hidden="true" />
                  {info.name}
                </label>
                <span style={muted}>{info.note}</span>
                {changed ? (
                  <span style={{ font: "400 12px/16px var(--font-sans)", color: "var(--text-muted)" }}>
                    Changed {stamp(changed.at)}
                    {changed.by ? ` by ${changed.by}` : ""}
                  </span>
                ) : null}
              </div>
              <fieldset className="module-roles" style={{ flex: "1 1 320px", margin: 0, padding: 0, border: 0 }}>
                <legend className="sr-only">Roles that use {info.name}</legend>
                {info.roles.map((role) => (
                  <Checkbox
                    key={role}
                    name={`${id}.${role}`}
                    defaultChecked={setting.roles.includes(role)}
                    label={id === "dpdpa" ? ({ client: "Clients: own scans", employee: "Employees: all scans", admin: "Admins: all scans" } as Record<string, string>)[role] ?? ROLE_NAME[role] : ROLE_NAME[role]}
                  />
                ))}
              </fieldset>
            </div>
          );
        })}
      </Card>
    </Page>
  );
}
