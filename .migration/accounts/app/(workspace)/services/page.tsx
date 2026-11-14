import { Denied, Page } from "@/components/Page";
import { Services } from "@/components/Services";
import { SITE } from "@/lib/services/catalogue";
import { pageAccess } from "@/lib/session";

export const metadata = { title: "Services" };
export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  if (!(await pageAccess("services", "/services")).allowed) return <Denied title="Our" accent="services." />;
  return (
    <Page
      title="Our"
      accent="services."
      lead={
        <>
          Everything PineBrook does, in one place. More on{" "}
          <a href={SITE} target="_blank" rel="noopener noreferrer">
            pinebrooktechnologies.com
          </a>
          .
        </>
      }
    >
      <Services />
    </Page>
  );
}
