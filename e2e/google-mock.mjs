const real = globalThis.fetch;
const HOSTS = new Set(["oauth2.googleapis.com", "www.googleapis.com"]);

globalThis.fetch = (input, init) => {
  const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  return HOSTS.has(url.hostname) ? real(`${process.env.E2E_GOOGLE_URL}${url.pathname}${url.search}`, init) : real(input, init);
};
