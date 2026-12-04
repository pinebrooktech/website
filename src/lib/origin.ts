function requestOrigin(request: Request): string {
  const origin = request.headers.get("origin");
  if (origin && origin !== "null") return origin;
  try {
    return new URL(request.headers.get("referer") ?? "").origin;
  } catch {
    return "";
  }
}

function ownOrigin(request: Request): string {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return "";
  const proto = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.slice(0, -1);
  return `${proto.split(",")[0].trim()}://${host.split(",")[0].trim()}`;
}

export function fromOwnSite(request: Request): boolean {
  const origin = requestOrigin(request);
  return origin !== "" && origin === ownOrigin(request);
}
