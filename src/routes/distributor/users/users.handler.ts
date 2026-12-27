import { and, asc, desc, eq, ilike, isNull } from 'drizzle-orm';

import db from '@lib/db';
import { account, access, user } from '@lib/db/schema';

export type UserWithAccount = { user: User; account: Account };

export const USER_SORT_KEYS = ['created_at', 'account', 'role'] as const;
export type UserSortKey = (typeof USER_SORT_KEYS)[number];
export type UserSortDir = 'asc' | 'desc';

export type UserListQuery = {
  /** Search term on child account names; empty = default own-account view. */
  q: string;
  sort: UserSortKey;
  dir: UserSortDir;
};

export const DEFAULT_USER_LIST_QUERY: UserListQuery = {
  q: '',
  sort: 'created_at',
  dir: 'desc',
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
 * reference), so this joins `user` ← `access` ← `account`.
 *
 * Scope is by viewer, not by entity:
 * - **Default (no search term):** only the logged-in distributor's own
 *   users (`account.id = session account`, since a distributor's own
 *   `distributorId` is null).
 * - **Search (`q` present):** child accounts only
 *   (`account.distributorId = session account`) whose `name` matches the
 *   term case-insensitively (`ILIKE`, wildcards escaped). The
 *   distributor's own account is never a search target, and an
 *   out-of-branch name returns nothing.
 *
 * Soft-deleted users, access rows, and accounts are excluded. One row
 * per `access` link: a user with access to two accounts in the branch
 * appears twice, once per account.
 *
 * Sorting is whitelisted (`created_at` / `account` / `role`, `asc` /
 * `desc`); unknown values fall back to `created_at` DESC, with the
 * time-ordered ULID `id` as a deterministic tie-breaker, so a user
 * just added lands at the top of the default view.
 */
export const listUsers = async (
  distributorAccountId: string,
  query: UserListQuery,
): Promise<{ items: UserWithAccount[]; query: UserListQuery }> => {
  const q = query.q.trim();
  const sort = (USER_SORT_KEYS as readonly string[]).includes(query.sort)
    ? query.sort
    : DEFAULT_USER_LIST_QUERY.sort;
  const dir =
    query.dir === 'asc' || query.dir === 'desc'
      ? query.dir
      : DEFAULT_USER_LIST_QUERY.dir;
  const normalized: UserListQuery = { q, sort, dir };

  const scope = q
    ? and(
        eq(account.distributorId, distributorAccountId),
        ilike(account.name, `%${escapeLike(q)}%`),
      )!
    : eq(account.id, distributorAccountId);

  const rows = await db
    .select({ user, account })
    .from(access)
    .innerJoin(user, eq(access.userId, user.id))
    .innerJoin(account, eq(access.accountId, account.id))
    .where(
      and(
        scope,
        isNull(user.deletedAt),
        isNull(access.deletedAt),
        isNull(account.deletedAt),
      ),
    )
    .orderBy(...orderByFor(normalized.sort, normalized.dir));

  // SAFETY: each row projects the full `user` and `account` tables,
  // which structurally match the global `User` / `Account` aliases.
  return {
    items: rows.map(
      (r) =>
        ({ user: r.user, account: r.account }) as unknown as UserWithAccount,
    ),
    query: normalized,
  };
};
