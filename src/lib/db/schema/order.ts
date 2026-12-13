import { orderStatusOptions } from '@lib/config/orders.config';
import ulid from '@lib/ulid';
import {
    date,
    index,
    integer,
    jsonb,
    numeric,
    pgEnum,
    pgTable,
    timestamp,
    varchar
} from 'drizzle-orm/pg-core';
import { account } from './account';
import { timestampMixin } from './mixin';
import { product, productVariation } from './product';

/**
 * Enum for Order Status. Tracks the lifecycle of an order from creation
 * through delivery. Values are derived from `orderStatusOptions` in
 * `orders.config.ts` (single source of truth): each entry's key is the
 * stored DB value (and the UI select value), its value is the label shown
 * in the UI. `Object.keys` widens to `string[]`, so the assertion restores
 * the non-empty tuple shape Drizzle's `pgEnum` requires.
 */
export const orderStatusEnum = pgEnum(
    'order_status',
    orderStatusOptions.flatMap((os) => Object.keys(os)) as [string, ...string[]],
);

/**
 * A customer order placed by an account. The `orderBy` account (via
 * `accountId`) is the buyer; `orderItems` are the line items, each pointing
 * to a specific product variation. Monetary fields (`deduction`, `discount`,
 * `charges`, `total`) are stored as numeric to preserve precision.
 *
 * The `remarks` field is a JSON array of free-text strings (e.g. delivery
 * instructions, cancellation reasons). `deliveryDate` is the scheduled
 * delivery; `dateDelivered` records the actual delivery date once the
 * order reaches a terminal state.
 */
export const order = pgTable(
    'order',
    {
        id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),

        accountId: varchar('account_id', { length: 26 })
            .references(() => account.id)
            .notNull(),

        orderDate: date('order_date', { mode: 'date' }).notNull(),
        orderStatus: orderStatusEnum('order_status').notNull().default('pending'),

        deduction: numeric('deduction', { precision: 10, scale: 2 })
            .notNull()
            .default('0'),
        discount: numeric('discount', { precision: 10, scale: 2 })
            .notNull()
            .default('0'),
        charges: numeric('charges', { precision: 10, scale: 2 })
            .notNull()
            .default('0'),
        total: numeric('total', { precision: 10, scale: 2 })
            .notNull()
            .default('0'),

        remarks: jsonb('remarks').$type<string[]>().notNull().default([]),

        deliveryDate: date('delivery_date', { mode: 'date' }),
        dateDelivered: timestamp('date_delivered', { mode: 'date', withTimezone: true }),

        ...timestampMixin(),
    },
    (t) => [
        index('order_account_status_idx').on(t.accountId, t.orderStatus),
        index('order_order_date_idx').on(t.orderDate),
    ],
);

/**
 * A line item within an order, tracking one product variation and its
 * quantity. Each item references the parent `order` and points to both a
 * `product` and its specific `productVariation` (which carries the price,
 * weight, packaging, etc.).
 *
 * The `quantity` is a positive integer representing the number of units
 * ordered for this variation.
 */
export const orderItem = pgTable(
    'order_item',
    {
        id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),

        orderId: varchar('order_id', { length: 26 })
            .references(() => order.id, { onDelete: 'cascade' })
            .notNull(),

        productId: varchar('product_id', { length: 26 })
            .references(() => product.id)
            .notNull(),

        variationId: varchar('variation_id', { length: 26 })
            .references(() => productVariation.id)
            .notNull(),

        quantity: integer('quantity').notNull().default(1),

        ...timestampMixin(),
    },
    (t) => [index('order_item_order_idx').on(t.orderId)],
);
