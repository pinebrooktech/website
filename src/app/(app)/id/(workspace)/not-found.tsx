import { Page } from "@/components/app/Page";

/**
 * The workspace's "not found", for an address that matches nothing and for Settings when the person is not a super.
 * It is the same page for both, so one cannot be told from the other.
 */
export default function NotFound() {
  return <Page title="Page not" accent="found." lead="There is nothing at this address." />;
}
