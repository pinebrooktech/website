import { auth } from "@/auth";
import { Sidebar } from "@/components/Sidebar";
import { initials, isStaff } from "@/lib/access";

export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const user = session?.user;
  return (
    <div className="shell">
      <div data-theme="dark" className="shell__side">
        <Sidebar
          name={user?.name ?? "Signed in"}
          email={user?.email ?? ""}
          initials={initials(user?.name, user?.email)}
          staff={isStaff(user?.email)}
        />
      </div>
      {children}
    </div>
  );
}
