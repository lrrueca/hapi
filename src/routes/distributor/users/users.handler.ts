import { and, desc, eq, isNull, or } from 'drizzle-orm';

import db from '@lib/db';
import { account, access, user } from '@lib/db/schema';

export type UserWithAccount = { user: User; account: Account };

/**
 * List the users visible to the logged-in distributor, newest first.
 *
 * Users are linked to accounts via the `access` join table (the source
 * of truth for user↔account membership — `user` carries no account
 * reference), so this joins `user` ← `access` ← `account`.
 *
 * Scope is by viewer, not by entity: a distributor sees its own users
 * (`account.id = session account`, since a distributor's own
 * `distributorId` is null) plus every user of an account in its branch
 * (`account.distributorId = session account`). Soft-deleted users,
 * access rows, and accounts are excluded. One row per `access` link:
 * a user with access to two accounts in the branch appears twice,
 * once per account.
 *
 * Ordered by `user.createdAt` descending, with the time-ordered ULID
 * `id` as a deterministic tie-breaker, so a user just added via the
 * account manage page's Users tab (which inserts `user` + `access`
 * together) lands at the top of this list.
 */
export const getAllAsync = async (
  distributorAccountId: string,
): Promise<UserWithAccount[]> => {
  const rows = await db
    .select({ user, account })
    .from(access)
    .innerJoin(user, eq(access.userId, user.id))
    .innerJoin(account, eq(access.accountId, account.id))
    .where(
      and(
        or(
          eq(account.id, distributorAccountId),
          eq(account.distributorId, distributorAccountId),
        ),
        isNull(user.deletedAt),
        isNull(access.deletedAt),
        isNull(account.deletedAt),
      ),
    )
    .orderBy(desc(user.createdAt), desc(user.id));

  // SAFETY: each row projects the full `user` and `account` tables,
  // which structurally match the global `User` / `Account` aliases.
  return rows.map(
    (r) => ({ user: r.user, account: r.account }) as unknown as UserWithAccount,
  );
};
