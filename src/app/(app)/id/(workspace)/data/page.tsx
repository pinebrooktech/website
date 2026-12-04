import { Denied, Page } from "@/components/app/Page";
import { pageAccess } from "@/lib/session";
import { Viewer } from "./Viewer";
import { appPath } from "@/lib/paths";

export const metadata = { title: "Data view" };
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function DataPage() {
  const { allowed } = await pageAccess("data", appPath("/data"));
  if (!allowed) return <Denied title="Data view" />;
  return (
    <Page title="Data view" lead="Paste a Postgres link or a CSV and look through it. It only reads, and nothing you paste is saved.">
      <Viewer />
    </Page>
  );
}
