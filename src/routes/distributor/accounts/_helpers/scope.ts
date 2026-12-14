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
 */
export const buildOrderBy = (filters: AccountListQuery) => {
    const column =
        filters.sort === 'name'
            ? account.name
            : filters.sort === 'updatedAt'
              ? account.updatedAt
              : account.createdAt;
    return filters.direction === 'asc' ? asc(column) : desc(column);
};
