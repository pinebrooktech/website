import { signOut } from "@/auth";
import { Button } from "@/components/ui";
import { Page } from "@/components/app/Page";
import { Sidebar } from "@/components/app/Sidebar";
import { Tour } from "@/components/app/Tour";
import { UpdateToast } from "@/components/app/UpdateToast";
import { initials, isRoleSwitcher } from "@/lib/access";
import { configured } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { appPath } from "@/lib/paths";

async function leave() {
  "use server";
  await signOut({ redirectTo: appPath("/signin") });
}

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  if (!configured) {
    return (
      <div className="shell">
        <Page title="Not connected" lead="No database is connected. Set DATABASE_URL to a Neon Postgres connection string." />
      </div>
    );
  }
  const user = await currentUser();
  if (!user || user.blocked) {
    return (
      <div className="shell">
        <Page
          title="Access"
          accent="suspended."
          lead={`${user?.email ?? "This account"} can no longer use PineBrook Accounts. If you think that is a mistake, email it@pinebrooktechnologies.com.`}
        >
          <form action={leave}>
            <Button type="submit" variant="secondary">
              Sign Out
            </Button>
          </form>
        </Page>
      </div>
    );
  }
  return (
    <div className="shell">
      <UpdateToast />
      <div data-theme="dark" className="shell__side">
        <Sidebar
          name={user.name}
          email={user.email}
          initials={initials(user.name, user.email)}
          role={user.role}
          account={user.account}
          organisation={user.account === "customer" ? user.organisationName : null}
          canSwitchRole={isRoleSwitcher(user.email) && user.role !== "super"}
          modules={user.modules}
        />
      </div>
      {children}
      {user.tourDoneAt ? null : <Tour />}
    </div>
  );
}
