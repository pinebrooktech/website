import { appPath } from "./paths";
import { GENERAL } from "./services/catalogue";

export const ONBOARD = {
  readiness: appPath("/readiness"),
  start: appPath("/home"),
  request: (slug: string = GENERAL) => appPath(`/services?request=${encodeURIComponent(slug)}#request`),
  signIn: appPath("/signin"),
};

export const DPDPA_SLUG = "dpdpa-compliance";
