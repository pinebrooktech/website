import "server-only";
import { ROLES, domainOf, fixedRole, isAdmin, isRole, isRoleSwitcher, pinnedEmails, staffDomain, type Role } from "@/lib/access";
import { database } from "@/lib/db";

const ROLE_VALUES = ROLES.map((role) => `'${role}'`).join(", ");
// The constraint on a table made before a role existed does not name it. This is true when it names every role.
const NAMES_EVERY_ROLE = ROLES.map((role) => `pg_get_constraintdef(oid) like '%''${role}''%'`).join(" and ");

// A database made before the super role has a role check that rejects it. This widens it, once. It is a step of its
// own, first, so its lock on iam_users is gone before the schema below takes locks on iam_users and organisations:
// run inside that script, two instances starting together deadlocked, each holding one lock and waiting for the other.
// The advisory lock lines up instances that start together; the check inside it makes the second a no-op.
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

// People who have signed in (or been added by an admin), their role, and the organisation a client belongs to.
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
  create index if not exists iam_users_organisation on iam_users (organisation_id);
  alter table organisations add column if not exists archived_at timestamptz;
`,
]);

export type User = {
  email: string;
  name: string;
  role: Role;
  organisationId: string | null;
  organisationName: string | null;
  suspended: boolean;
  createdAt: Date;
  lastSeenAt: Date | null;
  /** Pinned by SUPER_EMAILS or ADMIN_EMAILS: always that role, and the app cannot change it. */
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
  /** Archived organisations keep their clients but take no new ones, and leave the lists. */
  archivedAt: Date | null;
};

type UserRow = {
  email: string;
  name: string;
  role: string;
  organisation_id: string | null;
  organisation_name: string | null;
  suspended: boolean;
  created_at: Date;
  last_seen_at: Date | null;
};

const USER_SELECT = `
  select u.email, u.name, u.role, u.organisation_id, o.name as organisation_name, u.suspended, u.created_at, u.last_seen_at
  from iam_users u left join organisations o on o.id = u.organisation_id`;

function toUser(row: UserRow): User {
  // A role switcher in ADMIN_EMAILS is not pinned: they move between roles. SUPER_EMAILS always pins, and a super never switches.
  const pinned = fixedRole(row.email);
  const fixed = pinned === "super" || (pinned === "admin" && !isRoleSwitcher(row.email));
  return {
    email: row.email,
    name: row.name,
    role: pinned && fixed ? pinned : isRole(row.role) ? row.role : "guest",
    organisationId: row.organisation_id,
    organisationName: row.organisation_name,
    suspended: fixed ? false : row.suspended,
    createdAt: row.created_at,
    lastSeenAt: row.last_seen_at,
    fixed,
  };
}

export async function getUser(email: string) {
  const rows = await db.query<UserRow>(`${USER_SELECT} where u.email = $1`, [email]);
  return rows[0] ? toUser(rows[0]) : null;
}

/**
 * True for an address on the staff domain that nobody has added. Staff accounts are made by an admin
 * (People and access) or listed in SUPER_EMAILS or ADMIN_EMAILS, so a mistyped staff address is told so at sign-in.
 * Role switchers are the exception: they join as employees at first sign-in.
 */
export async function isUnknownStaff(email: string) {
  return domainOf(email) === staffDomain() && !fixedRole(email) && !isRoleSwitcher(email) && !(await getUser(email));
}

/** The role and organisation someone gets the first time they appear. Everyone else starts as a guest. */
async function startingPoint(email: string): Promise<{ role: Role; organisationId: string | null }> {
  const pinned = fixedRole(email);
  // A pinned super is stored as an admin. SUPER_EMAILS makes them super for as long as it lists them (toUser), so
  // taking the address out takes super away, and they stay an admin. A super made in People and access is stored as super.
  if (pinned) return { role: pinned === "super" ? "admin" : pinned, organisationId: null };
  const domain = domainOf(email);
  if (domain === staffDomain()) return { role: "employee", organisationId: null };
  const [org] = await db.query<{ id: string }>("select id from organisations where domain = $1 and archived_at is null", [domain]);
  return org ? { role: "client", organisationId: org.id } : { role: "guest", organisationId: null };
}

/** Returns the person, creating them on first sight. `created` says whether this call added them. */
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

/** Marks the person active. Written at most every five minutes, so page views stay cheap. */
export async function touch(email: string) {
  await db.query("update iam_users set last_seen_at = now() where email = $1 and (last_seen_at is null or last_seen_at < now() - interval '5 minutes')", [
    email,
  ]);
}

export async function listUsers() {
  const rows = await db.query<UserRow>(`${USER_SELECT} order by case u.role when 'guest' then 0 else 1 end, u.created_at desc`);
  return rows.map(toUser);
}

export async function listOrganisationUsers(organisationId: string) {
  const rows = await db.query<UserRow>(`${USER_SELECT} where u.organisation_id = $1 and not u.suspended order by u.name`, [organisationId]);
  return rows.map(toUser);
}

/** Admins and supers who can sign in, counting the addresses pinned by the environment. */
export async function countActiveAdmins() {
  const rows = await db.query<{ email: string }>("select email from iam_users where role = any($1) and not suspended", [ROLES.filter(isAdmin)]);
  return new Set([...rows.map((row) => row.email), ...pinnedEmails("admin"), ...pinnedEmails("super")]).size;
}

/** Supers who can sign in, counting the addresses in SUPER_EMAILS. */
export async function countActiveSupers() {
  const rows = await db.query<{ email: string }>("select email from iam_users where role = 'super' and not suspended");
  return new Set([...rows.map((row) => row.email), ...pinnedEmails("super")]).size;
}

export async function addUser(input: { email: string; name: string; role: Role; organisationId: string | null; by: string }) {
  const rows = await db.query<{ email: string }>(
    `insert into iam_users (email, name, role, organisation_id, updated_by) values ($1, $2, $3, $4, $5)
     on conflict (email) do nothing returning email`,
    [input.email, input.name, input.role, input.organisationId, input.by],
  );
  return rows.length === 1;
}

export async function updateUser(email: string, change: { role?: Role; organisationId?: string | null; suspended?: boolean; name?: string }, by: string) {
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
});

const ORG_SELECT = `
  select o.id, o.name, o.domain, o.contact_email, o.notes, o.created_at, o.archived_at,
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

export async function createOrganisation(input: { id: string; name: string; domain: string | null; contactEmail: string; notes: string; by: string }) {
  await db.query("insert into organisations (id, name, domain, contact_email, notes, created_by) values ($1, $2, $3, $4, $5, $6)", [
    input.id,
    input.name,
    input.domain,
    input.contactEmail,
    input.notes,
    input.by,
  ]);
}

export async function updateOrganisation(id: string, input: { name: string; domain: string | null; contactEmail: string; notes: string }) {
  const rows = await db.query<{ id: string }>(
    "update organisations set name = $2, domain = $3, contact_email = $4, notes = $5 where id = $1 returning id",
    [id, input.name, input.domain, input.contactEmail, input.notes],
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

/** Clients of a removed organisation go back to being guests, so nobody keeps a view of nothing. */
export async function deleteOrganisation(id: string, by: string) {
  let demoted = 0;
  await db.transaction(async (client) => {
    const result = await client.query(
      "update iam_users set role = 'guest', organisation_id = null, updated_at = now(), updated_by = $2 where organisation_id = $1 and role = 'client'",
      [id, by],
    );
    demoted = result.rowCount ?? 0;
    await client.query("delete from organisations where id = $1", [id]);
  });
  return demoted;
}
