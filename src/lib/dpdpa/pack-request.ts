import { PACKS, type Pack } from "./guest-content";

export function requestedPacks(slugs: readonly string[]): Pack[] {
  const picked = PACKS.filter((pack) => slugs.includes(pack.slug));
  const covered = new Set(picked.map((pack) => pack.includes).filter((name): name is string => Boolean(name)));
  return picked.filter((pack) => !covered.has(pack.name));
}

export function packRequestText(packs: readonly Pack[]) {
  const names = packs.map((pack) => pack.name);
  if (names.length === 1) return `I would like to talk about the ${names[0]} pack.`;
  return `I would like to talk about the ${names.slice(0, -1).join(", ")} and ${names[names.length - 1]} packs.`;
}
