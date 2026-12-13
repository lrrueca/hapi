import seed from '@lib/seed/index.flat.json' with { type: 'json' };
import orders from '@lib/seed/orders.json' with { type: 'json' };

export type OrderWithAccount = {
    order: Order;
    account: Account | undefined;
};

export type OrderFilters = {
    /** Free-text match against the order id or ordering account name. */
    q?: string;
    /** Restrict results to a single order status. */
    status?: Order['orderStatus'];
};

const seedAccounts = seed.accounts as unknown as Account[];
const accountsById = new Map(
    seedAccounts.map((account) => [account.id, account]),
);
const seedOrders = orders as unknown as Order[];

/**
 * Account types that may place orders received by the distributor. A
 * distributor only receives orders from its dealers and direct stores
 * (hapistores order from their dealer, not directly from the distributor).
 */
const SENDER_ACCOUNT_TYPES = new Set(['dealer', 'direct-store']);

/**
 * List every order placed by a dealer or direct-store account, together
 * with the resolved ordering account.
 *
 * Orders are filtered server-side: only orders whose `orderBy.accountId`
 * resolves to a dealer or direct-store account are returned, and optional
 * `status` / `q` filters narrow the result set.
 */
export const getAllAsync = async (
    filters: OrderFilters = {},
): Promise<OrderWithAccount[]> => {
    let results = seedOrders
        .map((order) => ({
            order,
            account: accountsById.get(order.orderBy.accountId),
        }))
        .filter(
            (entry): entry is OrderWithAccount =>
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
 * Look up a single order (received from a dealer / direct-store account)
 * by id.
 *
 * Returns `undefined` when the id does not match an order or when the
 * ordering account is missing or not a valid sender type.
 */
export const getOrderById = async (
    id: string,
): Promise<OrderWithAccount | undefined> => {
    const order = seedOrders.find((candidate) => candidate.id === id);
    if (!order) {
        return undefined;
    }

    const account = accountsById.get(order.orderBy.accountId);
    if (!account || !SENDER_ACCOUNT_TYPES.has(account.type)) {
        return undefined;
    }

    return { order, account };
};

/**
 * Sum of `variation.price * quantity` across all order items.
 */
export const getOrderSubtotal = (order: Order): number =>
    order.orderItems.reduce(
        (subtotal, item) => subtotal + item.variation.price * item.quantity,
        0,
    );
