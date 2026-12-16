import accountsSeed from '@lib/seed/index.flat.json' with { type: 'json' };
import badOrdersSeed from '@lib/seed/bad-orders.flat.json' with { type: 'json' };
import ordersSeed from '@lib/seed/orders.flat.json' with { type: 'json' };
import productSeed from '@lib/seed/product.flat.json' with { type: 'json' };

/**
 * Shared mock-order accessors.
 *
 * `orders.flat.json` stores orders and line items in flat, DB-shaped form —
 * `accountId` plus `productId`/`variationId` foreign keys, no embedded
 * objects — mirroring the `order` / `order_item` schema split. The UI,
 * however, reads a nested `Order` shape (declared in `src/global.d.ts`):
 * `orderBy`, and `orderItems[].product` / `.variation`.
 *
 * This module performs that join once so each tier's handler can stay a thin
 * filter layer instead of re-implementing the same traversal.
 *
 * Each tier keeps its own handler module for tier-specific scoping and
 * permissions; this module only provides the shared flat-to-nested join.
 */

// SAFETY: JSON seed data shape matches Account type (validated by seed scripts)
const accounts = accountsSeed.accounts as unknown as Account[];
// SAFETY: JSON seed data shape matches Product type (validated by seed scripts)
const products = productSeed.products as unknown as Product[];
// SAFETY: JSON seed data shape matches ProductVariation type (validated by seed scripts)
const variations =
    productSeed.productVariations as unknown as ProductVariation[];

/** Flat order rows as stored in `orders.flat.json`. */
type FlatOrder = {
    id: string;
    accountId: string;
    orderDate: string;
    orderStatus: Order['orderStatus'];
    deduction: string;
    discount: string;
    charges: string;
    total: string;
    remarks: string[];
    deliveryDate: string | null;
    dateDelivered: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
};

/** Flat order line rows as stored in `orders.flat.json`. */
type FlatOrderItem = {
    id: string;
    orderId: string;
    productId: string;
    variationId: string;
    quantity: number;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
};

// SAFETY: JSON seed data shape matches the flat order row types above
const flatOrders = ordersSeed.orders as unknown as FlatOrder[];
// SAFETY: JSON seed data shape matches the flat order line row types above
const flatOrderItems = ordersSeed.orderItems as unknown as FlatOrderItem[];

const accountsById = new Map(accounts.map((a) => [a.id, a]));
const productsById = new Map(products.map((p) => [p.id, p]));
const variationsById = new Map(variations.map((v) => [v.id, v]));

/** Order line items grouped by their parent order id. */
const itemsByOrderId = new Map<string, FlatOrderItem[]>();
for (const item of flatOrderItems) {
    const bucket = itemsByOrderId.get(item.orderId);
    if (bucket) bucket.push(item);
    else itemsByOrderId.set(item.orderId, [item]);
}

/**
 * Build the nested `Order` shape the UI expects from a flat order row:
 * resolves `orderBy` from the ordering account and attaches each line item's
 * product and variation.
 *
 * Rows whose ordering account, product, or variation cannot be resolved are
 * dropped rather than surfaced with `undefined` members, matching how the
 * other handlers treat dangling foreign keys.
 */
const toNestedOrder = (flatOrder: FlatOrder): Order | undefined => {
    const account = accountsById.get(flatOrder.accountId);
    if (!account) return undefined;

    const orderItems: OrderItem[] = [];
    for (const flatItem of itemsByOrderId.get(flatOrder.id) ?? []) {
        const product = productsById.get(flatItem.productId);
        const variation = variationsById.get(flatItem.variationId);
        if (!product || !variation) continue;

        orderItems.push({
            id: flatItem.id,
            product,
            variation,
            quantity: flatItem.quantity,
        });
    }

    return {
        id: flatOrder.id,
        orderBy: {
            accountId: account.id,
            name: account.name,
        },
        orderDate: flatOrder.orderDate,
        orderItems,
        orderStatus: flatOrder.orderStatus,
        // The fixture stores monetary columns as strings (matching the
        // `numeric` Drizzle columns); the UI reads them as numbers.
        deduction: Number(flatOrder.deduction),
        discount: Number(flatOrder.discount),
        charges: Number(flatOrder.charges),
        total: Number(flatOrder.total),
        remarks: flatOrder.remarks,
        deliveryDate: flatOrder.deliveryDate,
        dateDelivered: flatOrder.dateDelivered,
        createdAt: flatOrder.createdAt,
        updatedAt: flatOrder.updatedAt,
        deletedAt: flatOrder.deletedAt,
    };
};

/**
 * Every non-deleted order, each with its ordering account and line items
 * resolved into the nested `Order` shape.
 */
export const getAllOrders = (): Order[] =>
    flatOrders
        .filter((order) => !order.deletedAt)
        .map(toNestedOrder)
        .filter((order): order is Order => order !== undefined);

/**
 * Resolve a single order by id, fully joined.
 * Returns `undefined` for unknown or soft-deleted ids.
 */
export const findOrder = (id: string): Order | undefined => {
    const flatOrder = flatOrders.find(
        (order) => order.id === id && !order.deletedAt,
    );
    return flatOrder ? toNestedOrder(flatOrder) : undefined;
};

/** Flat bad-order rows as stored in `bad-orders.flat.json`. */
type FlatBadOrder = {
    id: string;
    orderId: string;
    claimerId: string;
    status: string;
    total: string;
    remarks: string[];
    reviewedAt: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
};

/** Flat bad-order line rows as stored in `bad-orders.flat.json`. */
type FlatBadOrderItem = {
    id: string;
    badOrderId: string;
    productId: string;
    variationId: string;
    quantity: number;
    reason: string;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
};

// SAFETY: JSON seed data shape matches the flat bad-order row types above
const flatBadOrders = badOrdersSeed.badOrders as unknown as FlatBadOrder[];
// SAFETY: JSON seed data shape matches the flat bad-order line row types above
const flatBadOrderItems =
    badOrdersSeed.badOrderItems as unknown as FlatBadOrderItem[];

/** Bad-order line items grouped by their parent bad-order id. */
const badItemsByBadOrderId = new Map<string, FlatBadOrderItem[]>();
for (const item of flatBadOrderItems) {
    const bucket = badItemsByBadOrderId.get(item.badOrderId);
    if (bucket) bucket.push(item);
    else badItemsByBadOrderId.set(item.badOrderId, [item]);
}

/**
 * The shape the bad-order views read.
 *
 * Structurally compatible with `Order` where the views touch it, but
 * deliberately does not extend `Order`: a bad order has no financial columns
 * of its own in the fixture, so `deduction`, `discount` and `charges` are
 * inherited from the disputed order (the behaviour the previous nested
 * fixture produced) rather than fabricated.
 */
export type BadOrderView = {
    id: string;
    /** The ordering account that filed the claim (rendered as `orderBy`). */
    orderBy: { accountId: string; name: string };
    orderDate: string;
    orderItems: OrderItem[];
    orderStatus: Order['orderStatus'];
    /** Inherited from the disputed order — see note above. */
    deduction: number;
    /** Inherited from the disputed order — see note above. */
    discount: number;
    /** Inherited from the disputed order — see note above. */
    charges: number;
    total: number;
    remarks: string[];
    reviewedAt: string | null;
    deliveryDate: string | null;
    dateDelivered: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
};

/**
 * Build the nested `Order` shape the bad-order UI expects from a flat
 * bad-order row.
 *
 * A bad order has no dates or status of its own in the fixture — the views
 * render the disputed order's `orderDate`, `deliveryDate`, `dateDelivered`
 * and `orderStatus` — so those are copied from the parent order and only the
 * claim's own fields (`id`, `total`, `remarks`, `reviewedAt`) come from the
 * bad-order row.
 */
/**
 * Statuses the bad-order views can badge. Declared before `toNestedBadOrder`
 * because that function reads it at call time.
 */
const ORDER_STATUSES = new Set<Order['orderStatus']>([
    'processing',
    'pending',
    'cancelled',
    'for-delivery',
    'in-transit',
    'delivered',
    'to-receive',
    'received',
]);

const toNestedBadOrder = (
    flatBadOrder: FlatBadOrder,
): BadOrderView | undefined => {
    const claimer = accountsById.get(flatBadOrder.claimerId);
    if (!claimer) return undefined;

    // Parent order supplies the dates and status the views display.
    const parentOrder = flatOrders.find(
        (order) => order.id === flatBadOrder.orderId,
    );

    const orderItems: OrderItem[] = [];
    for (const flatItem of badItemsByBadOrderId.get(flatBadOrder.id) ?? []) {
        const product = productsById.get(flatItem.productId);
        const variation = variationsById.get(flatItem.variationId);
        if (!product || !variation) continue;

        orderItems.push({
            id: flatItem.id,
            product,
            variation,
            quantity: flatItem.quantity,
        });
    }

    return {
        id: flatBadOrder.id,
        orderBy: {
            accountId: claimer.id,
            name: claimer.name,
        },
        orderDate: parentOrder?.orderDate ?? flatBadOrder.createdAt,
        orderItems,
        // The bad-order row stores its own lifecycle status (`approved`,
        // `rejected`, ...) in `status`, which is not an `Order['orderStatus']`
        // value. The views badge it as an order status, so fall back to the
        // parent order's status when the claim status is not order-shaped.
        orderStatus: ORDER_STATUSES.has(
            flatBadOrder.status as Order['orderStatus'],
        )
            ? (flatBadOrder.status as Order['orderStatus'])
            : (parentOrder?.orderStatus ?? 'received'),
        total: Number(flatBadOrder.total),
        remarks: flatBadOrder.remarks,
        reviewedAt: flatBadOrder.reviewedAt,
        // The bad-order fixture has no deduction/discount/charges of its own,
        // so these are inherited from the disputed order — matching what the
        // previous nested fixture handed the views.
        deduction: Number(parentOrder?.deduction ?? 0),
        discount: Number(parentOrder?.discount ?? 0),
        charges: Number(parentOrder?.charges ?? 0),
        deliveryDate: parentOrder?.deliveryDate ?? null,
        dateDelivered: parentOrder?.dateDelivered ?? null,
        createdAt: flatBadOrder.createdAt,
        updatedAt: flatBadOrder.updatedAt,
        deletedAt: flatBadOrder.deletedAt,
    };
};

/**
 * Every non-deleted bad order, joined into the shape the bad-order views read.
 */
export const getAllBadOrders = (): BadOrderView[] =>
    flatBadOrders
        .filter((badOrder) => !badOrder.deletedAt)
        .map(toNestedBadOrder)
        .filter((order): order is BadOrderView => order !== undefined);

/**
 * Resolve a single bad order by id, fully joined.
 * Returns `undefined` for unknown or soft-deleted ids.
 */
export const findBadOrder = (id: string): BadOrderView | undefined => {
    const flatBadOrder = flatBadOrders.find(
        (badOrder) => badOrder.id === id && !badOrder.deletedAt,
    );
    return flatBadOrder ? toNestedBadOrder(flatBadOrder) : undefined;
};

/**
 * Sum of `variation.price * quantity` across an order's line items.
 * Used by the order and bad-order detail views.
 */
export const getOrderSubtotal = (order: Order): number =>
    order.orderItems.reduce(
        (subtotal, item) => subtotal + item.variation.price * item.quantity,
        0,
    );
