import "server-only";
import { ACCOUNT_TYPES, ROLES, domainOf, fixedRole, isAccountType, isAdmin, isPlan, isRoleSwitcher, pinnedEmails, staffDomain, type AccountType, type Plan, type Role } from "@/lib/access";
import { addColumn, addIndex, database } from "@/lib/db";
import { testAccount } from "@/lib/test-accounts";

const STORED_ROLES = [...new Set<string>([...ACCOUNT_TYPES, ...ROLES])];
const ROLE_VALUES = STORED_ROLES.map((role) => `'${role}'`).join(", ");
const NAMES_EVERY_ROLE = STORED_ROLES.map((role) => `pg_get_constraintdef(oid) like '%''${role}''%'`).join(" and ");

const WIDEN_ROLE_CHECK = `
  do $$
  begin
    perform pg_advisory_xact_lock(hashtext('pinebrook.iam.schema'));
    if to_regclass('iam_users') is not null and exists (
      select 1 from pg_constraint
      where conrelid = 'iam_users'::regclass and contype = 'c' and conname = 'iam_users_role_check' and not (${NAMES_EVERY_ROLE})
    ) then
      alter table iam_users drop constraint iam_users_role_check;
      alter table iam_users add constraint iam_users_role_check check (role in (${ROLE_VALUES}));
    end if;
  end $$;
`;

const db = database([
  WIDEN_ROLE_CHECK,
  `
  create table if not exists organisations (
    id text primary key,
    name text not null,
    domain text unique,
    contact_email text not null default '',
    notes text not null default '',
    created_at timestamptz not null default now(),
    created_by text
  );
  create table if not exists iam_users (
    email text primary key,
    name text not null,
    role text not null default 'guest' check (role in (${ROLE_VALUES})),
    organisation_id text references organisations (id) on delete set null,
    suspended boolean not null default false,
    created_at timestamptz not null default now(),
    last_seen_at timestamptz,
    updated_at timestamptz not null default now(),
    updated_by text
  );
  ${addIndex("iam_users_organisation", "iam_users (organisation_id)")}
  ${addColumn("organisations", "archived_at", "timestamptz")}
  ${addColumn("iam_users", "tour_done_at", "timestamptz")}
  ${addColumn("organisations", "plan", "text not null default 'full'")}
  ${addColumn("organisations", "packs", "text[] not null default '{}'")}
  update iam_users set role = 'customer' where role in ('guest', 'client');
`,
]);

export type User = {
  email: string;
  name: string;
  role: Role;
  account: AccountType;
  organisationId: string | null;
  organisationName: string | null;
  organisationPacks: string[];
  suspended: boolean;
  createdAt: Date;
  lastSeenAt: Date | null;
  tourDoneAt: Date | null;
  fixed: boolean;
};

export type Organisation = {
  id: string;
  name: string;
  domain: string | null;
  contactEmail: string;
  notes: string;
  createdAt: Date;
  members: number;
  archivedAt: Date | null;
  plan: Plan;
  packs: string[];
};

type UserRow = {
  email: string;
  name: string;
  role: string;
  organisation_id: string | null;
  organisation_name: string | null;
  organisation_plan: string | null;
  organisation_packs: string[] | null;
  suspended: boolean;
  created_at: Date;
  last_seen_at: Date | null;
  tour_done_at: Date | null;
};

const USER_SELECT = `
  select u.email, u.name, u.role, u.organisation_id, o.name as organisation_name, o.plan as organisation_plan, o.packs as organisation_packs, u.suspended, u.created_at, u.last_seen_at, u.tour_done_at
  from iam_users u left join organisations o on o.id = u.organisation_id`;

function customerLevel(row: UserRow): Role {
  const plan = testAccount(row.email)?.plan ?? (row.organisation_id && row.organisation_plan === "full" ? "full" : "free");
  return plan === "full" ? "client" : "guest";
}

function toUser(row: UserRow): User {
  const pinned = fixedRole(row.email);
  const fixed = pinned === "super" || (pinned === "admin" && !isRoleSwitcher(row.email));
  const account: AccountType = pinned && fixed ? pinned : isAccountType(row.role) ? row.role : "customer";
  return {
    email: row.email,
    name: row.name,
    role: account === "customer" ? customerLevel(row) : account,
    account,
    organisationId: row.organisation_id,
    organisationName: row.organisation_name,
    organisationPacks: row.organisation_packs ?? [],
    suspended: fixed ? false : row.suspended,
    createdAt: row.created_at,
    lastSeenAt: row.last_seen_at,
    tourDoneAt: row.tour_done_at,
    fixed,
  };
}

export async function getUser(email: string) {
  const rows = await db.query<UserRow>(`${USER_SELECT} where u.email = $1`, [email]);
  return rows[0] ? toUser(rows[0]) : null;
}

async function startingPoint(email: string): Promise<{ role: AccountType; organisationId: string | null }> {
  const pinned = fixedRole(email);
  if (pinned) return { role: pinned === "super" ? "admin" : pinned, organisationId: null };
  if (testAccount(email)) return { role: "customer", organisationId: null };
  const domain = domainOf(email);
  if (domain === staffDomain()) return { role: "employee", organisationId: null };
  const [org] = await db.query<{ id: string }>("select id from organisations where domain = $1 and archived_at is null", [domain]);
  return { role: "customer", organisationId: org?.id ?? null };
}

export async function ensureUser(email: string, name: string): Promise<{ user: User; created: boolean }> {
  const existing = await getUser(email);
  if (existing) return { user: existing, created: false };
  const start = await startingPoint(email);
  const inserted = await db.query<{ email: string }>(
    `insert into iam_users (email, name, role, organisation_id) values ($1, $2, $3, $4)
     on conflict (email) do nothing returning email`,
    [email, name, start.role, start.organisationId],
  );
  return { user: (await getUser(email))!, created: inserted.length === 1 };
}

export async function completeTour(email: string) {
  await db.query("update iam_users set tour_done_at = now() where email = $1 and tour_done_at is null", [email]);
}

export async function touch(email: string) {
  await db.query("update iam_users set last_seen_at = now() where email = $1 and (last_seen_at is null or last_seen_at < now() - interval '5 minutes')", [
    email,
  ]);
}

export async function listUsers() {
  const rows = await db.query<UserRow>(`${USER_SELECT} order by case when u.role = 'customer' and coalesce(o.plan, 'free') <> 'full' then 0 else 1 end, u.created_at desc`);
  return rows.map(toUser);
}

export async function listOrganisationUsers(organisationId: string) {
  const rows = await db.query<UserRow>(`${USER_SELECT} where u.organisation_id = $1 and not u.suspended order by u.name`, [organisationId]);
  return rows.map(toUser);
}

export async function countActiveAdmins() {
  const rows = await db.query<{ email: string }>("select email from iam_users where role = any($1) and not suspended", [ROLES.filter(isAdmin)]);
  return new Set([...rows.map((row) => row.email), ...pinnedEmails("admin"), ...pinnedEmails("super")]).size;
}

export async function countActiveSupers() {
  const rows = await db.query<{ email: string }>("select email from iam_users where role = 'super' and not suspended");
  return new Set([...rows.map((row) => row.email), ...pinnedEmails("super")]).size;
}

export async function addUser(input: { email: string; name: string; role: AccountType; organisationId: string | null; by: string }) {
  const rows = await db.query<{ email: string }>(
    `insert into iam_users (email, name, role, organisation_id, updated_by) values ($1, $2, $3, $4, $5)
     on conflict (email) do nothing returning email`,
    [input.email, input.name, input.role, input.organisationId, input.by],
  );
  return rows.length === 1;
}

export async function updateUser(email: string, change: { role?: AccountType; organisationId?: string | null; suspended?: boolean; name?: string }, by: string) {
  const sets: string[] = [];
  const params: unknown[] = [email, by];
  const set = (column: string, value: unknown) => {
    params.push(value);
    sets.push(`${column} = $${params.length}`);
  };
  if (change.role !== undefined) set("role", change.role);
  if (change.organisationId !== undefined) set("organisation_id", change.organisationId);
  if (change.suspended !== undefined) set("suspended", change.suspended);
  if (change.name !== undefined) set("name", change.name);
  if (!sets.length) return;
  await db.query(`update iam_users set ${sets.join(", ")}, updated_at = now(), updated_by = $2 where email = $1`, params);
}

export async function removeUser(email: string) {
  await db.query("delete from iam_users where email = $1", [email]);
}

type OrgRow = {
  id: string;
  name: string;
  domain: string | null;
  contact_email: string;
  notes: string;
  created_at: Date;
  members: string;
  archived_at: Date | null;
  plan: string;
  packs: string[];
};

const toOrganisation = (row: OrgRow): Organisation => ({
  id: row.id,
  name: row.name,
  domain: row.domain,
  contactEmail: row.contact_email,
  notes: row.notes,
  createdAt: row.created_at,
  members: Number(row.members),
  archivedAt: row.archived_at,
  plan: isPlan(row.plan) ? row.plan : "full",
  packs: row.packs,
});

const ORG_SELECT = `
  select o.id, o.name, o.domain, o.contact_email, o.notes, o.created_at, o.archived_at, o.plan, o.packs,
         (select count(*) from iam_users u where u.organisation_id = o.id) as members
  from organisations o`;

export async function listOrganisations() {
  return (await db.query<OrgRow>(`${ORG_SELECT} order by lower(o.name)`)).map(toOrganisation);
}

export async function getOrganisation(id: string) {
  const rows = await db.query<OrgRow>(`${ORG_SELECT} where o.id = $1`, [id]);
  return rows[0] ? toOrganisation(rows[0]) : null;
}

export async function findOrganisationByDomain(domain: string, except?: string) {
  const rows = await db.query<{ id: string; name: string }>("select id, name from organisations where domain = $1 and id <> coalesce($2, '')", [
    domain,
    except ?? null,
  ]);
  return rows[0] ?? null;
}

export async function createOrganisation(input: { id: string; name: string; domain: string | null; contactEmail: string; notes: string; plan: Plan; packs: string[]; by: string }) {
  await db.query("insert into organisations (id, name, domain, contact_email, notes, plan, created_by, packs) values ($1, $2, $3, $4, $5, $6, $7, $8)", [
    input.id,
    input.name,
    input.domain,
    input.contactEmail,
    input.notes,
    input.plan,
    input.by,
    input.packs,
  ]);
}

export async function updateOrganisation(id: string, input: { name: string; domain: string | null; contactEmail: string; notes: string; plan: Plan; packs: string[] }) {
  const rows = await db.query<{ id: string }>(
    "update organisations set name = $2, domain = $3, contact_email = $4, notes = $5, plan = $6, packs = $7 where id = $1 returning id",
    [id, input.name, input.domain, input.contactEmail, input.notes, input.plan, input.packs],
  );
  return rows.length === 1;
}

export async function setOrganisationPlanPacks(id: string, plan: Plan, packs: string[]) {
  const rows = await db.query<{ id: string }>(
    "update organisations set plan = $2, packs = $3 where id = $1 and archived_at is null returning id",
    [id, plan, packs],
  );
  return rows.length === 1;
}

export async function setOrganisationArchived(id: string, archived: boolean) {
  const rows = await db.query<{ id: string }>(
    `update organisations set archived_at = case when $2 then now() else null end
     where id = $1 and (archived_at is null) = $2 returning id`,
    [id, archived],
  );
  return rows.length > 0;
}

export async function deleteOrganisation(id: string, by: string) {
  let demoted = 0;
  await db.transaction(async (client) => {
    const result = await client.query(
      "update iam_users set organisation_id = null, updated_at = now(), updated_by = $2 where organisation_id = $1 and role = 'customer'",
      [id, by],
    );
    demoted = result.rowCount ?? 0;
    await client.query("delete from organisations where id = $1", [id]);
  });
  return demoted;
}
