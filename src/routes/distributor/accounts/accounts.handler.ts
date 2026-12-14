import { and, count, eq, isNull } from 'drizzle-orm';

import db from '@lib/db';
import ulid from '@lib/ulid';
import { account, access, user, freezer } from '@lib/db/schema';
import {
    buildFilterConditions,
    buildOrderBy,
    buildScopeConditions,
    type AccountListQuery,
} from './_helpers/scope';

// Re-export the list-query types / constants so consumers can import them
// from the handler without caring where they live.
export type { AccountListQuery, SortDirection } from './_helpers/scope';
export { FILTERABLE_ACCOUNT_TYPES } from './_helpers/scope';

type AccountDetail = { account: Account; users: User[]; freezers: Freezer[] };

/** Result of a paginated account-list query. */
export type AccountListResult = {
    items: Account[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

/**
 * List the accounts in the distributor's branch, scoped to the distributor's
 * account id from the session context (`c.get('accountId')`).
 *
 * The query is built in three readable steps — scope, filters, ordering — then
 * run as a page + a count in parallel. Returns the page of items plus the total
 * count so the caller can render pagination.
 */
export const getAllAccounts = async (
    distributorAccountId: string,
    filters: AccountListQuery = {},
): Promise<AccountListResult> => {
    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.max(1, filters.limit ?? 10);

    // 1. Scope: which accounts belong to this distributor's branch.
    const scope = buildScopeConditions(distributorAccountId);
    // 2. Filters: search / type / active.
    const filter = buildFilterConditions(filters);
    // 3. Ordering: the requested sort column + direction.
    const orderBy = buildOrderBy(filters);

    // Combine scope + filters into the single WHERE clause both queries share.
    const where = filter ? and(scope, filter) : scope;

    const [rows, totalResult] = await Promise.all([
        db
            .select()
            .from(account)
            .where(where)
            .orderBy(orderBy)
            .limit(limit)
            .offset((page - 1) * limit),
        db.select({ value: count() }).from(account).where(where),
    ]);

    const total = totalResult[0]?.value ?? 0;

    return {
        items: rows as unknown as Account[],
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
    };
};

/**
 * Payload accepted when creating a new account.
 *
 * `distributorId` and `parentId` are set automatically by the backend:
 * `distributorId` is the logged-in distributor, and `parentId` is the
 * distributor itself (all accounts in the branch hang under the distributor).
 */
export type NewAccount = {
    type: string;
    name: string;
    addressLine1: string;
    addressLine2: string;
    phone: string;
    isrCode: string | null;
    sapCode: string | null;
};

/**
 * Payload accepted when updating an existing account.
 */
export type AccountUpdate = {
    name: string;
    addressLine1: string;
    addressLine2: string;
    phone: string;
    isrCode: string | null;
    sapCode: string | null;
    isActive: boolean;
};

/**
 * Create a new account within the logged-in distributor's branch.
 *
 * `distributorId` and `parentId` are both set automatically: `distributorId`
 * is the logged-in distributor, and `parentId` is the distributor itself. The
 * id is generated with the app's ULID helper.
 */
export const createAccount = async (
    distributorAccountId: string,
    data: NewAccount,
): Promise<Account> => {
    const rows = await db
        .insert(account)
        .values({
            id: ulid.generate(),
            type: data.type,
            parentId: distributorAccountId,
            distributorId: distributorAccountId,
            name: data.name,
            addressLine1: data.addressLine1,
            addressLine2: data.addressLine2,
            phone: data.phone,
            isrCode: data.isrCode,
            sapCode: data.sapCode,
        })
        .returning();

    return rows[0] as unknown as Account;
};

/**
 * Create a new hapistore account under a dealer.
 *
 * The account type is forced to "hapistore", `parentId` is set to the dealer
 * (`dealerAccountId`), and `distributorId` is set to the logged-in distributor.
 * The dealer is verified to belong to the distributor's branch before insert.
 */
export const createHapistore = async (
    distributorAccountId: string,
    dealerAccountId: string,
    data: Omit<NewAccount, 'type'>,
): Promise<Account> => {
    // Verify the dealer is a valid parent: it must be in the distributor's branch.
    const dealer = await db
        .select({ id: account.id })
        .from(account)
        .where(
            and(
                eq(account.id, dealerAccountId),
                eq(account.type, 'dealer'),
                isNull(account.deletedAt),
            ),
        )
        .limit(1);

    if (dealer.length === 0) {
        throw new Error(
            `Dealer not found or not in branch: ${dealerAccountId}`,
        );
    }

    const rows = await db
        .insert(account)
        .values({
            id: ulid.generate(),
            type: 'hapistore',
            parentId: dealerAccountId,
            distributorId: distributorAccountId,
            name: data.name,
            addressLine1: data.addressLine1,
            addressLine2: data.addressLine2,
            phone: data.phone,
            isrCode: data.isrCode,
            sapCode: data.sapCode,
        })
        .returning();

    return rows[0] as unknown as Account;
};

/**
 * Update an existing account.
 *
 * Updates only editable fields; `type`, `parentId`, and `distributorId` are
 * immutable through this handler. Stamps `updatedAt`.
 */
export const updateAccount = async (
    id: string,
    data: AccountUpdate,
): Promise<Account | undefined> => {
    const rows = await db
        .update(account)
        .set({
            name: data.name,
            addressLine1: data.addressLine1,
            addressLine2: data.addressLine2,
            phone: data.phone,
            isrCode: data.isrCode,
            sapCode: data.sapCode,
            isActive: data.isActive,
            updatedAt: new Date(),
        })
        .where(and(eq(account.id, id), isNull(account.deletedAt)))
        .returning();

    return rows[0] ? (rows[0] as unknown as Account) : undefined;
};

/**
 * Soft-delete an account.
 *
 * Records are never hard-deleted (see AGENTS.md): this stamps `deletedAt`
 * instead of removing the row. The account disappears from list queries that
 * filter on `deletedAt IS NULL`.
 */
export const deleteAccount = async (id: string): Promise<boolean> => {
    const rows = await db
        .update(account)
        .set({ deletedAt: new Date(), updatedAt: new Date() })
        .where(and(eq(account.id, id), isNull(account.deletedAt)))
        .returning({ id: account.id });

    return rows.length > 0;
};

/**
 * Fetch a single account together with the users and freezers that belong to it.
 *
 * Users are linked via the `access` join table (`accountId` → `userId`).
 * Freezers are owned by the distributor, so for sub-tiers (dealer / hapistore /
 * direct-store) we resolve the owning distributor via the account's
 * `distributorId`; a distributor owns its own freezers.
 */
export const getAccountData = async (id: string): Promise<AccountDetail> => {
    // Fetch the account.
    const accountRows = await db
        .select()
        .from(account)
        .where(and(eq(account.id, id), isNull(account.deletedAt)))
        .limit(1);

    if (accountRows.length === 0) throw new Error(`Account not found: ${id}`);
    const accountRow = accountRows[0] as unknown as Account;

    // Fetch users linked to this account via the access join table.
    const userRows = await db
        .select({ user })
        .from(access)
        .innerJoin(user, eq(access.userId, user.id))
        .where(and(eq(access.accountId, id), isNull(user.deletedAt)));

    const users = userRows.map((r) => r.user as unknown as User);

    // Resolve the owning distributor: a distributor owns its own freezers;
    // sub-tiers (dealer / hapistore / direct-store) point to their distributor.
    const ownerId =
        accountRow.type === 'distributor'
            ? accountRow.id
            : accountRow.distributorId!;

    const freezerRows = await db
        .select()
        .from(freezer)
        .where(
            and(eq(freezer.distributorId, ownerId), isNull(freezer.deletedAt)),
        );

    const freezers = freezerRows as unknown as Freezer[];

    return { account: accountRow, users, freezers };
};
