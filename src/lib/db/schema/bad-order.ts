import { badOrderStatusOptions } from '@lib/config/bad-order.config';
import ulid from '@lib/ulid';
import {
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
import { order } from './order';
import { product, productVariation } from './product';

/**
 * Enum for Bad Order Status. Tracks the lifecycle of a bad order report
 * from initial reporting through review and approval/rejection. Values
 * are derived from `badOrderStatusOptions` in `bad-order.config.ts` (single
 * source of truth): each entry's key is the stored DB value (and the UI
 * select value), its value is the label shown in the UI. `Object.keys`
 * widens to `string[]`, so the assertion restores the non-empty tuple shape
 * Drizzle's `pgEnum` requires.
 */
export const badOrderStatusEnum = pgEnum(
    'bad_order_status',
    badOrderStatusOptions.flatMap((bos) => Object.keys(bos)) as [string, ...string[]],
);

/**
 * A bad order report filed when items from a delivered order are found to
 * be in defective or poor condition. The `claimerId` account is the
 * one filing the report (dealer / direct-store); `orderId` links back to
 * the original order that the defective items came from. The `total`
 * field represents the value of the defective items.
 *
 * The `remarks` field is a JSON array of free-text strings (e.g. damage
 * descriptions, review notes). `reviewedAt` records when the report was
 * reviewed.
 */
export const badOrder = pgTable(
    'bad_order',
    {
        id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),

        claimerId: varchar('claimer_id', { length: 26 })
            .references(() => account.id)
            .notNull(),

        orderId: varchar('order_id', { length: 26 })
            .references(() => order.id)
            .notNull(),

        status: badOrderStatusEnum('status').notNull().default('reported'),

        total: numeric('total', { precision: 10, scale: 2 })
            .notNull()
            .default('0'),

        remarks: jsonb('remarks').$type<string[]>().notNull().default([]),

        reviewedAt: timestamp('reviewed_at', { mode: 'date', withTimezone: true }),

        ...timestampMixin(),
    },
    (t) => [
        index('bad_order_claimer_status_idx').on(t.claimerId, t.status),
        index('bad_order_order_id_idx').on(t.orderId),
    ],
);

/**
 * A line item within a bad order report, tracking one product variation
 * and its defective quantity. Each item references the parent `badOrder`
 * and points to both a `product` and its specific `productVariation`
 * (which carries the price, weight, packaging, etc.).
 *
 * The `quantity` is a positive integer representing the number of defective
 * units reported for this variation. The `reason` field is a free-text
 * description of the defect (e.g. "melted", "damaged packaging", "expired").
 */
export const badOrderItem = pgTable(
    'bad_order_item',
    {
        id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),

        badOrderId: varchar('bad_order_id', { length: 26 })
            .references(() => badOrder.id, { onDelete: 'cascade' })
            .notNull(),

        productId: varchar('product_id', { length: 26 })
            .references(() => product.id)
            .notNull(),

        variationId: varchar('variation_id', { length: 26 })
            .references(() => productVariation.id)
            .notNull(),

        quantity: integer('quantity').notNull().default(1),
        reason: varchar('reason', { length: 500 }),

        ...timestampMixin(),
    },
    (t) => [index('bad_order_item_bad_order_idx').on(t.badOrderId)],
);
