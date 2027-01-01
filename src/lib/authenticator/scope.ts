import type { Role } from "@/lib/access";

export type Owner = { email: string; role: Role };
export type Shared = { ownerEmail: string; shared: boolean };

const TEAM_RANK: Partial<Record<Role, number>> = { employee: 1, admin: 2, super: 3 };
const NOT_TEAM_RANK = 3;

export const teamRank = (role: Role | null | undefined) => (role ? (TEAM_RANK[role] ?? 0) : 0);

const ownerRankOf = (ownerRole: Role | null) => (ownerRole ? teamRank(ownerRole) || NOT_TEAM_RANK : NOT_TEAM_RANK);

export function canSee(viewer: Owner, account: Shared & { ownerRole: Role | null }) {
  if (viewer.email === account.ownerEmail) return true;
  if (!account.shared) return false;
  const viewerRank = teamRank(viewer.role);
  return viewerRank > 0 && viewerRank >= ownerRankOf(account.ownerRole);
}

export const sharedWith = (ownerRole: Role | null) => {
  const rank = ownerRankOf(ownerRole);
  return rank === 1 ? "Employees, admins and supers" : rank === 2 ? "Admins and supers" : "Supers";
};
