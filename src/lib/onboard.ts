import { appPath } from "./paths";
import { GENERAL } from "./services/catalogue";

/**
 * Where the website's calls to action lead. There is no inquiry form to fill in: every CTA takes the visitor into the workspace,
 * where a signed-out visitor signs in (or creates an account with their email) and lands on the page the button named.
 */
export const ONBOARD = {
  /** "Start the Readiness Check": the readiness assessment inside the workspace. */
  readiness: appPath("/readiness"),
  /** "Get Started": the workspace home. */
  start: appPath("/home"),
  /** "Request This Service": the workspace's request form with the service chosen. Without a slug, "Something else". */
  request: (slug: string = GENERAL) => appPath(`/services?request=${encodeURIComponent(slug)}#request`),
  signIn: appPath("/signin"),
};

/** The catalogue slug of the DPDPA service, for the DPDPA pages' requests. */
export const DPDPA_SLUG = "dpdpa-compliance";
