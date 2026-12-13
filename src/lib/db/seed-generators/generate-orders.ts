/**
 * Mock data generator for orders.
 *
 * Reads accounts/users from `index.flat.json` and products from `products.json`,
 * then writes ~180 randomized orders to `orders.json`.
 *
 * Run with: pnpm tsx src/lib/db/seed-generators/generate-orders.ts
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Generators live outside src/lib/seed/, which holds JSON fixtures only.
const SEED_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'seed');

// ---------------------------------------------------------------------------
// Types (mirrors the Order interface in src/global.d.ts)
// ---------------------------------------------------------------------------

interface Account {
    id: string;
    type: string;
    isActive: boolean;
    name: string;
    parentId: string | null;
}

interface Product {
    id: string;
    name: string;
    description: string;
    tags: string[];
    currency: string;
    brand: string;
    createdAt: string;
    updatedAt: string;
    deletedAt: string;
}

interface ProductVariation {
    id: string;
    productId: string;
    weight: number;
    weightUnit: string;
    packaging: string;
    badge: string;
    imageUrl: string;
    price: number;
    isAvailable: boolean;
    createdAt: string;
    updatedAt: string;
    deletedAt: string;
}

type OrderStatus =
    | 'processing'
    | 'pending'
    | 'cancelled'
    | 'for-delivery'
    | 'in-transit'
    | 'delivered'
    | 'to-receive'
    | 'received';

interface OrderItem {
    id: string;
    product: Product;
    variation: ProductVariation;
    quantity: number;
}

interface Order {
    id: string;
    orderBy: { accountId: string; name: string };
    orderDate: string;
    orderItems: OrderItem[];
    orderStatus: OrderStatus;
    deduction: number;
    discount: number;
    charges: number;
    total: number;
    remarks: string[];
    deliveryDate: string | null;
    dateDelivered: string | null;
    createdAt: string;
    updatedAt: string;
    deletedAt: null;
}

// ---------------------------------------------------------------------------
// Seeded RNG (mulberry32) so regeneration is reproducible
// ---------------------------------------------------------------------------

const SEED = 0x40a71e;
let rngState = SEED;
function rand(): number {
    rngState |= 0;
    rngState = (rngState + 0x6d2b79f5) | 0;
    let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const randInt = (min: number, max: number) =>
    Math.floor(rand() * (max - min + 1)) + min;
const pick = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];
function weighted<T>(entries: [T, number][]): T {
    const total = entries.reduce((s, [, w]) => s + w, 0);
    let r = rand() * total;
    for (const [value, w] of entries) {
        r -= w;
        if (r <= 0) return value;
    }
    return entries[entries.length - 1][0];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const ULID_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
let ulidCounter = randInt(0, 1023); // random-ish initial counter
let lastMs = 0;

function ulid(ms: number): string {
    if (ms === lastMs) {
        ulidCounter = (ulidCounter + 1) % 32 ** 10;
    } else {
        lastMs = ms;
        ulidCounter = randInt(0, 32 ** 10 - 1);
    }
    let time = ms;
    let timePart = '';
    for (let i = 0; i < 10; i++) {
        timePart = ULID_ALPHABET[time % 32] + timePart;
        time = Math.floor(time / 32);
    }
    let randPart = ulidCounter;
    let random = '';
    for (let i = 0; i < 16; i++) {
        random = ULID_ALPHABET[randPart % 32] + random;
        randPart = Math.floor(randPart / 32);
    }
    return timePart + random;
}

const MONTHS = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Format a Date the way the other seed files do: "Jul-22-2025, Tue" */
function seedDate(d: Date): string {
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${MONTHS[d.getMonth()]}-${dd}-${d.getFullYear()}, ${DAYS[d.getDay()]}`;
}

const addDays = (d: Date, days: number) =>
    new Date(d.getTime() + days * 86_400_000);
const round2 = (n: number) => Math.round(n * 100) / 100;

// ---------------------------------------------------------------------------
// Load source data
// ---------------------------------------------------------------------------

const flat = JSON.parse(
    readFileSync(join(SEED_DIR, 'index.flat.json'), 'utf-8'),
);
const products: Product[] = JSON.parse(
    readFileSync(join(SEED_DIR, 'products.json'), 'utf-8'),
);
const variations: ProductVariation[] = JSON.parse(
    readFileSync(join(SEED_DIR, 'product-variations.json'), 'utf-8'),
);

const accounts: Account[] = flat.accounts;
const buyers = accounts.filter((a) => a.isActive && a.type !== 'distributor');
const productById = new Map(products.map((p) => [p.id, p]));

/** Variations grouped by their base product. */
const variationsByProductId = new Map<string, ProductVariation[]>();
for (const variation of variations) {
    const list = variationsByProductId.get(variation.productId) ?? [];
    list.push(variation);
    variationsByProductId.set(variation.productId, list);
}

/**
 * The variation an order line prices against: the first available one,
 * falling back to the product's first variation.
 */
const defaultVariation = (productId: string): ProductVariation | undefined => {
    const list = variationsByProductId.get(productId) ?? [];
    return list.find((v) => v.isAvailable) ?? list[0];
};

// ---------------------------------------------------------------------------
// Generate orders
// ---------------------------------------------------------------------------

const ORDER_COUNT = 180;
const NOW = new Date('2027-11-30T10:00:00Z'); // fixed "now" for reproducibility (matches latest dates in other seed files)
const SPAN_MS = 365 * 86_400_000; // trailing 12 months

const STATUS_WEIGHTS: [OrderStatus, number][] = [
    ['delivered', 45],
    ['received', 15],
    ['cancelled', 8],
    ['for-delivery', 8],
    ['in-transit', 7],
    ['to-receive', 6],
    ['processing', 6],
    ['pending', 5],
];

const REMARK_POOL = [
    'Deliver before noon',
    'Caller requested printed receipt',
    'Freezer area is on the 2nd floor — bring cart',
    'Contact store manager on arrival',
    'Restock vanilla flavors first',
    'Customer requested extra packing',
    'Pay by check — invoice attached',
    'Gate code 4821',
    'Please call 30 minutes before delivery',
    'Include promo flyers for the weekend sale',
    'Store is closed on Mondays',
    'Handle with care — fragile stock inside',
];

const CANCEL_REASONS = [
    'Cancelled — customer changed order',
    'Cancelled — payment not settled',
    'Cancelled — duplicate order',
    'Cancelled by distributor — out of stock',
];

/** Quantity with a heavy low-end skew, occasional bulk orders. */
function randomQuantity(): number {
    const r = rand();
    if (r < 0.45) return randInt(1, 5);
    if (r < 0.75) return randInt(6, 20);
    if (r < 0.93) return randInt(21, 50);
    return randInt(51, 120);
}

function generateOrder(index: number): Order {
    // Spread orders across the trailing year, denser toward recent months.
    const ageFraction = rand() ** 1.3; // 0 = recent, 1 = oldest
    const orderDate = new Date(
        NOW.getTime() - ageFraction * SPAN_MS - randInt(0, 86_400_000),
    );
    const createdAt = orderDate;
    const updatedAt = addDays(createdAt, randInt(0, 5));

    const status = weighted(STATUS_WEIGHTS);

    // Line items: 1–8 unique products.
    const itemCount = weighted<[number, number]>([
        [1, 15],
        [2, 25],
        [3, 20],
        [4, 15],
        [5, 12],
        [6, 7],
        [7, 4],
        [8, 2],
    ]);
    const shuffled = [...products].sort(() => rand() - 0.5);
    const chosen = shuffled
        .map((product) => ({
            product,
            variation: defaultVariation(product.id),
        }))
        .filter(
            (
                entry,
            ): entry is { product: Product; variation: ProductVariation } =>
                !!entry.variation,
        )
        .slice(0, itemCount);
    const orderItems: OrderItem[] = chosen.map(({ product, variation }) => ({
        id: ulid(orderDate.getTime() + index),
        product,
        variation,
        quantity: randomQuantity(),
    }));

    // Money math. Price lives on the variation, not the base product.
    const subtotal = orderItems.reduce(
        (s, item) => s + item.variation.price * item.quantity,
        0,
    );
    const discount = rand() < 0.3 ? round2(subtotal * (rand() * 0.1)) : 0;
    const deduction = rand() < 0.15 ? randInt(50, 500) : 0;
    const charges = rand() < 0.25 ? randInt(100, 400) : 0;
    const total = Math.max(
        0,
        Math.round(subtotal - discount - deduction + charges),
    );

    // Delivery dates, consistent with status.
    const leadTimeDays = randInt(2, 10);
    const deliveryDate = addDays(orderDate, leadTimeDays);
    let dateDelivered: string | null = null;
    if (status === 'delivered' || status === 'received') {
        dateDelivered = seedDate(addDays(deliveryDate, randInt(0, 2)));
    }
    const hasDeliveryDate = [
        'delivered',
        'received',
        'for-delivery',
        'in-transit',
    ].includes(status);

    // Remarks.
    const remarks: string[] = [];
    if (status === 'cancelled') {
        remarks.push(pick(CANCEL_REASONS));
    }
    const remarkCount = rand() < 0.5 ? 0 : randInt(1, 2);
    for (let i = 0; i < remarkCount; i++) {
        const r = pick(REMARK_POOL);
        if (!remarks.includes(r)) remarks.push(r);
    }

    const buyer = pick(buyers);

    return {
        id: ulid(orderDate.getTime()),
        orderBy: { accountId: buyer.id, name: buyer.name },
        orderDate: seedDate(orderDate),
        orderItems,
        orderStatus: status,
        deduction,
        discount,
        charges,
        total,
        remarks,
        deliveryDate: hasDeliveryDate ? seedDate(deliveryDate) : null,
        dateDelivered,
        createdAt: seedDate(createdAt),
        updatedAt: seedDate(updatedAt),
        deletedAt: null,
    };
}

const orders: Order[] = Array.from({ length: ORDER_COUNT }, (_, i) =>
    generateOrder(i),
);

// Newest first (by embedded timestamp in the ULID is not needed; sort by generated orderDate via raw Date is lost,
// so regenerate sort keys: we kept createdAt as string — re-sort using orderDate parse is unreliable, so sort by ULID desc).
orders.sort((a, b) => (a.id < b.id ? 1 : -1));

// ---------------------------------------------------------------------------
// Validate before writing
// ---------------------------------------------------------------------------

const errors: string[] = [];
const seenIds = new Set<string>();
for (const order of orders) {
    if (seenIds.has(order.id)) errors.push(`duplicate order id ${order.id}`);
    seenIds.add(order.id);
    if (!accounts.some((a) => a.id === order.orderBy.accountId)) {
        errors.push(
            `${order.id}: unknown buyer account ${order.orderBy.accountId}`,
        );
    }
    if (order.orderItems.length === 0) errors.push(`${order.id}: no items`);
    const itemIds = new Set(order.orderItems.map((i) => i.id));
    if (itemIds.size !== order.orderItems.length)
        errors.push(`${order.id}: duplicate item ids`);
    for (const item of order.orderItems) {
        if (!productById.has(item.product.id))
            errors.push(`${order.id}: unknown product ${item.product.id}`);
        if (item.variation.productId !== item.product.id)
            errors.push(
                `${order.id}: variation ${item.variation.id} does not belong to product ${item.product.id}`,
            );
        if (item.quantity < 1) errors.push(`${order.id}: bad quantity`);
    }
    const subtotal = order.orderItems.reduce(
        (s, i) => s + i.variation.price * i.quantity,
        0,
    );
    const expected = Math.max(
        0,
        Math.round(subtotal - order.discount - order.deduction + order.charges),
    );
    if (expected !== order.total)
        errors.push(
            `${order.id}: total mismatch ${order.total} != ${expected}`,
        );
    if (
        (order.orderStatus === 'delivered' ||
            order.orderStatus === 'received') &&
        !order.dateDelivered
    ) {
        errors.push(`${order.id}: ${order.orderStatus} without dateDelivered`);
    }
    if (
        order.dateDelivered &&
        !['delivered', 'received'].includes(order.orderStatus)
    ) {
        errors.push(`${order.id}: dateDelivered set on ${order.orderStatus}`);
    }
}
if (errors.length) {
    console.error('Validation failed:');
    for (const e of errors) console.error(' -', e);
    process.exit(1);
}

// ---------------------------------------------------------------------------
// Write
// ---------------------------------------------------------------------------

const outPath = join(SEED_DIR, 'orders.json');
writeFileSync(outPath, JSON.stringify(orders, null, 4) + '\n');

const byStatus: Record<string, number> = {};
for (const o of orders)
    byStatus[o.orderStatus] = (byStatus[o.orderStatus] ?? 0) + 1;
console.log(`Wrote ${orders.length} orders to ${outPath}`);
console.log('Status breakdown:', byStatus);
