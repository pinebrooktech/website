import { Page } from "@/components/Page";

/** What a workspace page shows when it is not there for this person, such as Settings for anyone who is not super. */
export default function NotFound() {
  return <Page title="Page not" accent="found." lead="There is nothing at this address." />;
}
