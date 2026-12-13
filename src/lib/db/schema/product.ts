import ulid from '@lib/ulid';
import { boolean, jsonb, numeric, pgTable, varchar } from 'drizzle-orm/pg-core';
import { timestampMixin } from './mixin';

/**
 * The base product in the catalog: its identity and marketing attributes.
 * Sellable attributes (size, packaging, price, availability) and the product
 * photo live on `productVariation`; one product can have many variations.
 */
export const product = pgTable('product', {
    id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),

    name: varchar('name', { length: 100 }).notNull(),
    description: varchar('description', { length: 1000 }),

    tags: jsonb('tags').$type<string[]>().notNull().default([]),

    brand: varchar('brand', { length: 100 }),

    currency: varchar('currency', { length: 3 }).notNull().default('PHP'),

    ...timestampMixin(),
});

/**
 * A sellable variation of a `product`: the size, packaging, badge, price,
 * availability and photo of one offering. `imageUrl` sits here rather than on
 * the base because photos differ per packaging/size. The reusable base
 * (name/description/brand) lives on `product`; each variation points at one
 * product via `productId`.
 *
 * No unique constraint on the spec: two variations may legitimately share a
 * size and packaging while differing by badge or promotion.
 */
export const productVariation = pgTable('product_variation', {
    id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),

    productId: varchar('product_id', { length: 26 })
        .references(() => product.id)
        .notNull(),

    weight: numeric('weight', { precision: 10, scale: 2 })
        .notNull()
        .default('0'),
    weightUnit: varchar('weight_unit', { length: 20 }),

    packaging: varchar('packaging', { length: 50 }),
    badge: varchar('badge', { length: 50 }),

    imageUrl: varchar('image_url', { length: 255 }),

    price: numeric('price', { precision: 10, scale: 2 }).notNull(),

    isAvailable: boolean('is_available').notNull().default(true),

    ...timestampMixin(),
});
