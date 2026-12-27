import { and, asc, desc, eq, ilike, isNull, like, ne, sql } from 'drizzle-orm';

import { PAGE_SIZE } from '@lib/config/pagination.config';
import { userRole } from '@lib/config/user.config';
import db from '@lib/db';
import { account, access, roleEnum, user } from '@lib/db/schema';
import ulid from '@lib/ulid';

export type UserWithAccount = { user: User; account: Account };

export const USER_SORT_KEYS = ['created_at', 'account', 'role'] as const;
export type UserSortKey = (typeof USER_SORT_KEYS)[number];
export type UserSortDir = 'asc' | 'desc';

export type UserListQuery = {
  /** Search term on child account names; empty = default own-account view. */
  q: string;
  sort: UserSortKey;
  dir: UserSortDir;
  /** 1-based page number; omitted/invalid values fall back to 1. */
  page: number;
};

export const DEFAULT_USER_LIST_QUERY: UserListQuery = {
  q: '',
  sort: 'created_at',
  dir: 'desc',
  page: 1,
};

/**
 * Parse the list query params into a normalized `UserListQuery`.
 *
 * Accepts either the separate `sort`/`dir` params or the toolbar sort
 * select's composite `sort=key:dir` value. Unknown values fall back to
 * the defaults (`created_at` DESC).
 */
export const parseUserListQuery = (
  raw: Record<string, string | string[]>,
): UserListQuery => {
  const single = (name: string): string | undefined => {
    const value = raw[name];
    return Array.isArray(value) ? value[0] : value;
  };
  let sort: UserSortKey = DEFAULT_USER_LIST_QUERY.sort;
  let dir: UserSortDir = DEFAULT_USER_LIST_QUERY.dir;
  const sortParam = single('sort');
  if (sortParam?.includes(':')) {
    const [key, d] = sortParam.split(':');
    if ((USER_SORT_KEYS as readonly string[]).includes(key))
      sort = key as UserSortKey;
    if (d === 'asc' || d === 'desc') dir = d;
  } else {
    if ((USER_SORT_KEYS as readonly string[]).includes(sortParam ?? ''))
      sort = sortParam as UserSortKey;
    const dirParam = single('dir');
    if (dirParam === 'asc' || dirParam === 'desc') dir = dirParam;
  }
  const pageParam = parseInt(single('page') ?? '', 10);
  return {
    q: single('q')?.trim() ?? '',
    sort,
    dir,
    page: Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1,
  };
};

/** Escape LIKE wildcards so `%` / `_` in a search term act as literals. */
const escapeLike = (term: string): string =>
  term.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');

const orderByFor = (sort: UserSortKey, dir: UserSortDir) => {
  const d = dir === 'asc' ? asc : desc;
  switch (sort) {
    case 'account':
      return [d(account.name), desc(user.createdAt), desc(user.id)];
    case 'role':
      return [d(user.role), desc(user.createdAt), desc(user.id)];
    default:
      return [d(user.createdAt), d(user.id)];
  }
};

/**
 * List the users for the distributor users page.
 *
 * Users are linked to accounts via the `access` join table (the source
 * of truth for user↔account membership — `user` carries no account
 * reference), so this joins `user` ← `access` ← `account`. The card
 * renders the joined `account`, so every row always shows which
 * account the person belongs to.
 *
 * Only users whose **role tier matches the listed account's type**
 * are shown (`distributor-*` on a distributor, `dealer-*` on a
 * dealer, …). `access` also carries cross-tier oversight links —
 * e.g. a direct-store-admin who can log into the distributor —
 * but those are login permissions, not staff of the account, so
 * they must not surface on its list.
 *
 * Scope is by viewer, not by entity:
 * - **Default (no search term):** only the logged-in distributor's own
 *   users (`account.id = session account`, since a distributor's own
 *   `distributorId` is null).
 * - **Search (`q` present):** child accounts only
 *   (`account.distributorId = session account`) whose `name` matches
 *   the term case-insensitively (`ILIKE`, wildcards escaped). The
 *   distributor's own account is never a search target, and an
 *   out-of-branch name returns nothing.
 *
 * Soft-deleted users, access rows, and accounts are excluded. One row
 * per `access` link: a user with access to two accounts in the branch
 * appears twice, once per account.
 *
 * Sorting is whitelisted (`created_at` / `account` / `role`, `asc` /
 * `desc`); unknown values fall back to `created_at` DESC, with the
 * time-ordered ULID `id` as a deterministic tie-breaker.
 */
export const listUsers = async (
  distributorAccountId: string,
  query: UserListQuery,
): Promise<{
  items: UserWithAccount[];
  query: UserListQuery;
  total: number;
  page: number;
  pageSize: number;
}> => {
  const q = query.q.trim();
  const sort = (USER_SORT_KEYS as readonly string[]).includes(query.sort)
    ? query.sort
    : DEFAULT_USER_LIST_QUERY.sort;
  const dir =
    query.dir === 'asc' || query.dir === 'desc'
      ? query.dir
      : DEFAULT_USER_LIST_QUERY.dir;
  const page = Number.isInteger(query.page) && query.page >= 1 ? query.page : 1;
  const normalized: UserListQuery = { q, sort, dir, page };

  const scope = q
    ? and(
        eq(account.distributorId, distributorAccountId),
        ilike(account.name, `%${escapeLike(q)}%`),
      )!
    : eq(account.id, distributorAccountId);

  // One shared filter drives both the total count and the page
  // slice, so the pagination can never disagree with the cards.
  const where = and(
    scope,
    // Staff of the listed account only: role tier must match the
    // account's type. `user.role` is an enum, so cast to text
    // before LIKE.
    like(sql`${user.role}::text`, sql`${account.type} || '-%'`),
    isNull(user.deletedAt),
    isNull(access.deletedAt),
    isNull(account.deletedAt),
  );

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)` })
    .from(access)
    .innerJoin(user, eq(access.userId, user.id))
    .innerJoin(account, eq(access.accountId, account.id))
    .where(where);

  const rows = await db
    .select({ user, account })
    .from(access)
    .innerJoin(user, eq(access.userId, user.id))
    .innerJoin(account, eq(access.accountId, account.id))
    .where(where)
    .orderBy(...orderByFor(normalized.sort, normalized.dir))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  // SAFETY: each row projects the full `user` and `account` tables,
  // which structurally match the global `User` / `Account` aliases.
  return {
    items: rows.map(
      (r) =>
        ({ user: r.user, account: r.account }) as unknown as UserWithAccount,
    ),
    query: normalized,
    total: Number(total),
    page,
    pageSize: PAGE_SIZE,
  };
};

// ─── Create ("Create User for this Account") ─────────────────────────
//
// Creates a user record for the logged-in distributor's own account
// only, linked via `access` in one transaction. Roles are stripped
// down to the distributor tier (`distributor-admin` / `distributor-user`)
// both in the form and here — a forged role is rejected server-side.
// No password is collected: the backend assigns the default password
// (bcrypt-hashed, from `DEFAULT_USER_PASSWORD`), mirroring the account
// manage tab. Validation rules mirror `accounts.handler.ts`.

export class ValidationError extends Error {
  readonly fields: Record<string, string>;
  constructor(fields: Record<string, string>) {
    super('User form validation failed');
    this.name = 'ValidationError';
    this.fields = fields;
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

/** Roles a user of the logged-in distributor's own account may hold. */
export const DISTRIBUTOR_ROLES = [
  'distributor-admin',
  'distributor-user',
] as const;

export type NewDistributorUser = {
  firstName: string;
  middleName: string | null;
  lastName: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  username: string;
  role: string;
};

/** Normalize a Philippine phone number to `+63 9XX-XXX-XXXX` (mobile)
 *  or `+63 <area> <subscriber>` (landline); `null` when invalid. */
const normalizePhone = (input: string): string | null => {
  const cleaned = input.replace(/[^+\d]/g, '');
  let number = cleaned;
  if (cleaned.startsWith('+63')) number = cleaned.slice(3);
  else if (cleaned.startsWith('63')) number = cleaned.slice(2);
  else if (cleaned.startsWith('0')) number = cleaned.slice(1);
  if (!/^[2-9]/.test(number)) return null;
  if (number.startsWith('9') && number.length === 10) {
    return `+63 ${number.slice(0, 3)}-${number.slice(3, 6)}-${number.slice(6)}`;
  }
  if (/^[2-8]/.test(number) && number.length >= 8 && number.length <= 11) {
    const area =
      number.startsWith('2') && number.length === 9 ? '2' : number.slice(0, 2);
    const sub = number.slice(area.length);
    return `+63 ${area} ${sub.slice(0, 4)}-${sub.slice(4)}`;
  }
  return null;
};

const USER_LABELS: Record<string, string> = {
  firstName: 'First Name',
  middleName: 'Middle Name',
  lastName: 'Last Name',
  addressLine1: 'Address Line 1',
  addressLine2: 'Address Line 2',
  phone: 'Phone No.',
  username: 'Username',
  role: 'Role',
};

const validateDistributorUserPayload = (raw: NewDistributorUser) => {
  const fields: Record<string, string> = {};
  const clean = {
    firstName: raw.firstName?.trim() ?? '',
    middleName: raw.middleName?.trim() || null,
    lastName: raw.lastName?.trim() ?? '',
    addressLine1: raw.addressLine1?.trim() ?? '',
    addressLine2: raw.addressLine2?.trim() ?? '',
    phone: raw.phone?.trim() ?? '',
    username: raw.username?.trim() ?? '',
    role: raw.role?.trim() ?? '',
  };
  for (const key of [
    'firstName',
    'lastName',
    'addressLine1',
    'addressLine2',
    'phone',
    'username',
  ] as const) {
    if (!clean[key]) fields[key] = `${USER_LABELS[key]} is required.`;
  }
  for (const key of ['addressLine1', 'addressLine2'] as const) {
    if (clean[key] && clean[key].length < 5) {
      fields[key] = `${USER_LABELS[key]} must be at least 5 characters.`;
    }
  }
  for (const [key, max] of Object.entries({
    firstName: 255,
    middleName: 255,
    lastName: 255,
    addressLine1: 255,
    addressLine2: 255,
    phone: 32,
    username: 255,
  }) as Array<[keyof NewDistributorUser, number]>) {
    if (clean[key] && clean[key].length > max) {
      fields[key as string] =
        `${USER_LABELS[key]} must be at most ${max} characters.`;
    }
  }
  if (clean.username && clean.username.length < 3) {
    fields.username = 'Username must be at least 3 characters.';
  }
  if (clean.phone && !fields.phone) {
    const normalized = normalizePhone(clean.phone);
    if (!normalized) fields.phone = 'Enter a valid Philippine phone number.';
    else clean.phone = normalized;
  }
  if (
    !clean.role ||
    !(DISTRIBUTOR_ROLES as readonly string[]).includes(clean.role)
  ) {
    fields.role = 'Role must be a distributor role.';
  }
  if (Object.keys(fields).length > 0) throw new ValidationError(fields);
  return clean;
};

export const createDistributorUser = async (
  distributorAccountId: string,
  data: NewDistributorUser,
): Promise<User> => {
  const accounts = await db
    .select()
    .from(account)
    .where(and(eq(account.id, distributorAccountId), isNull(account.deletedAt)))
    .limit(1);
  if (accounts.length === 0 || accounts[0].type !== 'distributor') {
    throw new NotFoundError(
      `Distributor account not found: ${distributorAccountId}`,
    );
  }

  const clean = validateDistributorUserPayload(data);

  const taken = await db
    .select({ id: user.id })
    .from(user)
    .where(and(eq(user.username, clean.username), isNull(user.deletedAt)))
    .limit(1);
  if (taken.length > 0) {
    throw new ValidationError({ username: 'Username is already taken.' });
  }

  const defaultPassword = process.env.DEFAULT_USER_PASSWORD;
  if (!defaultPassword) throw new Error('DEFAULT_USER_PASSWORD is not set.');
  const bcrypt = await import('bcrypt');
  const hash = await bcrypt.hash(defaultPassword, 10);

  const inserted = await db.transaction(async (tx) => {
    const rows = await tx
      .insert(user)
      .values({
        id: ulid.generate(),
        firstName: clean.firstName,
        middleName: clean.middleName,
        lastName: clean.lastName,
        addressLine1: clean.addressLine1,
        addressLine2: clean.addressLine2,
        phone: clean.phone,
        username: clean.username,
        password: hash,
        role: clean.role as (typeof roleEnum.enumValues)[number],
        isActive: true,
      })
      .returning();
    await tx.insert(access).values({
      id: ulid.generate(),
      userId: rows[0].id,
      accountId: distributorAccountId,
    });
    return rows;
  });

  return inserted[0] as unknown as User;
};

// ─── Edit / delete / reset ──────────────────────────────────────────────
//
// Scoped to the session distributor's branch: the user must be live
// and linked via a live `access` row to the distributor's own account
// or to one of its child accounts. The password is only ever set to
// the backend default on reset.

const ROLE_VALUES = new Set(userRole.flatMap((entry) => Object.keys(entry)));

const branchAccessExists = (distributorAccountId: string) => sql`exists (
  select 1 from access
  join account on account.id = access.account_id
  where access.user_id = ${user.id}
    and access.deleted_at is null
    and account.deleted_at is null
    and (account.id = ${distributorAccountId} or account.distributor_id = ${distributorAccountId})
)`;

/** The live user, or `null` when unknown / out of branch. */
const findBranchUser = async (distributorAccountId: string, userId: string) => {
  const rows = await db
    .select()
    .from(user)
    .where(
      and(
        eq(user.id, userId),
        isNull(user.deletedAt),
        branchAccessExists(distributorAccountId),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
};

export type UpdateDistributorUser = {
  firstName: string;
  middleName: string | null;
  lastName: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  username: string;
  role: string;
  isActive: boolean;
};

const validateDistributorUserEditPayload = (raw: UpdateDistributorUser) => {
  const fields: Record<string, string> = {};
  const clean = {
    firstName: raw.firstName?.trim() ?? '',
    middleName: raw.middleName?.trim() || null,
    lastName: raw.lastName?.trim() ?? '',
    addressLine1: raw.addressLine1?.trim() ?? '',
    addressLine2: raw.addressLine2?.trim() ?? '',
    phone: raw.phone?.trim() ?? '',
    username: raw.username?.trim() ?? '',
    role: raw.role?.trim() ?? '',
    isActive: raw.isActive,
  };
  for (const key of [
    'firstName',
    'lastName',
    'addressLine1',
    'addressLine2',
    'phone',
    'username',
  ] as const) {
    if (!clean[key]) fields[key] = `${USER_LABELS[key]} is required.`;
  }
  if (clean.username && clean.username.length < 3) {
    fields.username = 'Username must be at least 3 characters.';
  }
  if (clean.username && clean.username.length > 255) {
    fields.username = 'Username must be at most 255 characters.';
  }
  for (const key of ['addressLine1', 'addressLine2'] as const) {
    if (clean[key] && clean[key].length < 5) {
      fields[key] = `${USER_LABELS[key]} must be at least 5 characters.`;
    }
  }
  if (clean.phone && !fields.phone) {
    const normalized = normalizePhone(clean.phone);
    if (!normalized) fields.phone = 'Enter a valid Philippine phone number.';
    else clean.phone = normalized;
  }
  if (!ROLE_VALUES.has(clean.role)) {
    fields.role = 'Choose a valid role.';
  }
  if (Object.keys(fields).length > 0) throw new ValidationError(fields);
  return clean;
};

export const updateDistributorUser = async (
  distributorAccountId: string,
  userId: string,
  data: UpdateDistributorUser,
): Promise<User> => {
  const existing = await findBranchUser(distributorAccountId, userId);
  if (!existing) throw new NotFoundError(`User not found: ${userId}`);
  const clean = validateDistributorUserEditPayload(data);
  if (clean.username !== existing.username) {
    const taken = await db
      .select({ id: user.id })
      .from(user)
      .where(
        and(
          eq(user.username, clean.username),
          isNull(user.deletedAt),
          ne(user.id, userId),
        ),
      )
      .limit(1);
    if (taken.length > 0) {
      throw new ValidationError({ username: 'Username is already taken.' });
    }
  }
  const rows = await db
    .update(user)
    .set({
      firstName: clean.firstName,
      middleName: clean.middleName,
      lastName: clean.lastName,
      addressLine1: clean.addressLine1,
      addressLine2: clean.addressLine2,
      phone: clean.phone,
      username: clean.username,
      role: clean.role as (typeof roleEnum.enumValues)[number],
      isActive: clean.isActive,
      updatedAt: new Date(),
    })
    .where(and(eq(user.id, userId), isNull(user.deletedAt)))
    .returning();
  return rows[0] as unknown as User;
};

/** Soft-delete the user row only (access links stay). */
export const deleteDistributorUser = async (
  distributorAccountId: string,
  userId: string,
): Promise<boolean> => {
  const rows = await db
    .update(user)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(user.id, userId),
        isNull(user.deletedAt),
        branchAccessExists(distributorAccountId),
      ),
    )
    .returning({ id: user.id });
  return rows.length > 0;
};

export const resetDistributorUserPassword = async (
  distributorAccountId: string,
  userId: string,
): Promise<boolean> => {
  const existing = await findBranchUser(distributorAccountId, userId);
  if (!existing) return false;
  const defaultPassword = process.env.DEFAULT_USER_PASSWORD;
  if (!defaultPassword) throw new Error('DEFAULT_USER_PASSWORD is not set.');
  const bcrypt = await import('bcrypt');
  const hash = await bcrypt.hash(defaultPassword, 10);
  const rows = await db
    .update(user)
    .set({ password: hash, updatedAt: new Date() })
    .where(
      and(
        eq(user.id, userId),
        isNull(user.deletedAt),
        branchAccessExists(distributorAccountId),
      ),
    )
    .returning({ id: user.id });
  return rows.length > 0;
};
