import {
    getAllBadOrders,
    findBadOrder,
    getOrderSubtotal,
    type BadOrderView,
} from '@lib/db/mock-orders';
import seed from '@lib/seed/index.flat.json' with { type: 'json' };

export type BadOrderWithAccount = {
    order: BadOrderView;
    account: Account | undefined;
};

export type BadOrderFilters = {
    /** Free-text match against the bad order id or reporting account name. */
    q?: string;
    /** Restrict results to a single order status. */
    status?: Order['orderStatus'];
};

// SAFETY: JSON seed data shape matches Account type (validated by seed scripts)
const seedAccounts = seed.accounts as unknown as Account[];
const accountsById = new Map(seedAccounts.map((a) => [a.id, a]));

/**
 * Sum of `variation.price * quantity` across the bad order's line items.
 *
 * Re-exported from the shared module so the detail view keeps importing the
 * subtotal from the slice rather than reaching into `@lib/db` directly.
 */
export const getBadOrderSubtotal = getOrderSubtotal;

/**
 * Account types whose bad orders are received by the dealer.
 *
 * NOTE: this matches the distributor slice's set verbatim, which looks like a
 * copy-paste carried over when the slice was created — a dealer's claimants
 * would ordinarily be its hapistores, not other dealers. Left unchanged here
 * to keep this migration import-only; tightening it is a separate scoping
 * decision for the dealer tier.
 */
const SENDER_ACCOUNT_TYPES = new Set(['dealer', 'direct-store']);

/**
 * List every bad order reported by a dealer or direct-store account,
 * together with the resolved reporting account.
 *
 * Bad orders are filtered server-side: only bad orders whose
 * `orderBy.accountId` resolves to a dealer or direct-store account are
 * returned, and optional `status` / `q` filters narrow the result set.
 */
export const getAllAsync = async (
    filters: BadOrderFilters = {},
): Promise<BadOrderWithAccount[]> => {
    let results = getAllBadOrders()
        .map((order) => ({
            order,
            account: accountsById.get(order.orderBy.accountId),
        }))
        .filter(
            (entry): entry is BadOrderWithAccount =>
                !!entry.account && SENDER_ACCOUNT_TYPES.has(entry.account.type),
        );

    if (filters.status) {
        results = results.filter(
            (entry) => entry.order.orderStatus === filters.status,
        );
    }

    if (filters.q) {
        const query = filters.q.trim().toLowerCase();
        results = results.filter(
            (entry) =>
                entry.order.id.toLowerCase().includes(query) ||
                entry.order.orderBy.name.toLowerCase().includes(query) ||
                (entry.account?.name.toLowerCase().includes(query) ?? false),
        );
    }

    return results;
};

/**
 * Look up a single bad order (reported by a dealer / direct-store
 * account) by id.
 *
 * Returns `undefined` when the id does not match a bad order or when the
 * reporting account is missing or not a valid sender type.
 */
export const getBadOrderById = async (
    id: string,
): Promise<BadOrderWithAccount | undefined> => {
    const order = findBadOrder(id);
    if (!order) {
        return undefined;
    }

    const account = accountsById.get(order.orderBy.accountId);
    if (!account || !SENDER_ACCOUNT_TYPES.has(account.type)) {
        return undefined;
    }

    return { order, account };
};
