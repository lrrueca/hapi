import {
    and,
    asc,
    desc,
    eq,
    ilike,
    inArray,
    isNull,
    ne,
    or,
} from 'drizzle-orm';
import type { SQL } from 'drizzle-orm';
import { account } from '@lib/db/schema';

/** Account types that may be filtered on (the distributor's child tiers). */
export const FILTERABLE_ACCOUNT_TYPES = [
    'dealer',
    'direct-store',
    'hapistore',
] as const;

/** Columns the list can be sorted by. */
export const SORTABLE_COLUMNS = ['name', 'createdAt', 'updatedAt'] as const;

/** Sort direction. */
export type SortDirection = 'asc' | 'desc';

/**
 * Query options for the account list: a free-text search, multi-select type /
 * active filters, a single sort column + direction, and pagination.
 */
export type AccountListQuery = {
    /** Free-text search across name, address lines, and phone (undefined = no search). */
    search?: string;
    /** Restrict to these account types (empty / undefined = all types). */
    types?: string[];
    /** Restrict to active (true) or idle (false) accounts (undefined = both). */
    isActive?: boolean;
    /** Column to sort by. Defaults to `createdAt`. */
    sort?: (typeof SORTABLE_COLUMNS)[number];
    /** Sort direction. Defaults to `desc`. */
    direction?: SortDirection;
    /** 1-based page number. Defaults to 1. */
    page?: number;
    /** Page size. Defaults to 10. */
    limit?: number;
};

/**
 * Build the WHERE clause that scopes a query to the distributor's branch.
 *
 * Scope: accounts whose `distributorId` is the logged-in distributor, excluding
 * distributors themselves and soft-deleted rows. Using `distributorId` (rather
 * than `parentId`) captures the whole branch — dealers, their hapistores, and
 * direct stores — since a hapistore's `parentId` is its dealer while its
 * `distributorId` is the top-level distributor.
 *
 * This is the *viewer* scope only; filters (search / type / active) are added
 * separately by `buildFilterConditions` so each concern stays readable.
 */
export const buildScopeConditions = (
    distributorAccountId: string,
): SQL<unknown> =>
    and(
        eq(account.distributorId, distributorAccountId),
        ne(account.type, 'distributor'),
        isNull(account.deletedAt),
    )!;

/**
 * Build the WHERE clause that restricts a query to **one** account that must
 * belong to the given distributor's branch.
 *
 * This is the single-row counterpart to `buildScopeConditions`, for the
 * `:id` routes (`GET/PUT/DELETE /:id` and the manage page). It exists because
 * filtering on `id` alone lets any authenticated distributor read, edit, or
 * delete an account in *any* branch by guessing a ULID — an IDOR.
 *
 * Note the scope is `distributorId`, not `parentId`: a hapistore's parent is
 * its dealer, so scoping on `parentId` would hide legitimate branch members.
 * Unlike the list scope this does **not** exclude `type = 'distributor'`,
 * because the target of a `:id` route may legitimately be the session account
 * itself (a distributor managing its own record).
 *
 * Soft-deleted rows are excluded so a deleted account cannot be read or edited.
 */
export const buildScopedAccountCondition = (
    distributorAccountId: string,
    accountId: string,
): SQL<unknown> =>
    and(
        eq(account.id, accountId),
        eq(account.distributorId, distributorAccountId),
        isNull(account.deletedAt),
    )!;

/**
 * Build the WHERE clause for the list filters: free-text search (name, address
 * lines, phone), account type (multi-select), and the active flag.
 *
 * Search is a case-insensitive partial match (`ILIKE`) across the three fields,
 * wrapped in `%` wildcards. An empty / whitespace-only search is ignored.
 */
export const buildFilterConditions = (
    filters: AccountListQuery,
): SQL<unknown> | undefined => {
    const conditions: SQL<unknown>[] = [];

    // Free-text search across name, address lines, and phone.
    const search = filters.search?.trim();
    if (search) {
        const pattern = `%${search}%`;
        conditions.push(
            or(
                ilike(account.name, pattern),
                ilike(account.addressLine1, pattern),
                ilike(account.addressLine2, pattern),
                ilike(account.phone, pattern),
            )!,
        );
    }

    // Account types (multi-select).
    if (filters.types && filters.types.length > 0) {
        const types = filters.types.filter((t) =>
            (FILTERABLE_ACCOUNT_TYPES as readonly string[]).includes(t),
        );
        if (types.length > 0) {
            conditions.push(inArray(account.type, types));
        }
    }

    // Active flag.
    if (filters.isActive !== undefined) {
        conditions.push(eq(account.isActive, filters.isActive));
    }

    return conditions.length > 0 ? and(...conditions)! : undefined;
};

/**
 * Resolve a sort column + direction into an `ORDER BY` fragment. Falls back to
 * `createdAt desc` when the column is missing or unrecognized.
 *
 * The direction applies to every sortable column, including `name`; it used to
 * be applied only to the `createdAt` / `updatedAt` fallbacks, so choosing
 * "Name" silently pinned the list to ascending.
 */
export const buildOrderBy = (filters: AccountListQuery) => {
    const SORT_COLUMNS = {
        name: account.name,
        updatedAt: account.updatedAt,
        createdAt: account.createdAt,
    } as const;

    const column =
        filters.sort && filters.sort in SORT_COLUMNS
            ? SORT_COLUMNS[filters.sort]
            : SORT_COLUMNS.createdAt;

    return filters.direction === 'asc' ? asc(column) : desc(column);
};
