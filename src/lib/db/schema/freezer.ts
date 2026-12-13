import ulid from '@lib/ulid'
import { index, integer, pgTable, real, varchar } from 'drizzle-orm/pg-core'
import { timestampMixin } from './mixin'

/**
 * A freezer model variation: the reusable brand + model + capacity + unit +
 * model-year spec. New specs are added as new variation rows; physical units
 * reference a variation via FK.
 *
 * There is deliberately no unique constraint on the spec. The same
 * brand/model/capacity can be manufactured across several model years, so
 * each year is its own legitimate variation row. Duplicate specs are
 * prevented at insert time instead.
 */
export const freezerVariation = pgTable(
    'freezer_variation',
    {
        id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),
        brand: varchar('brand', { length: 255 }).notNull(),
        model: varchar('model', { length: 255 }).notNull(),
        yearModel: integer('year_model').notNull(),
        capacity: real('capacity').notNull(),
        unit: varchar('unit', { length: 12 }).notNull(),
        ...timestampMixin()
    },
    (t) => [index('freezer_variation_spec_idx').on(t.brand, t.model, t.capacity, t.unit, t.yearModel)],
)

/**
 * Represents a physical freezer unit.
 * Enforces a unique constraint on barcode to prevent duplicate inventory entries.
 * The reusable spec (brand/model/capacity/unit) lives on `freezer_variation`;
 * each unit points at one variation via `variationId`.
 */
export const freezer = pgTable('freezer', {
    id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),
    variationId: varchar('variation_id', { length: 26 })
        .references(() => freezerVariation.id)
        .notNull(),
    barcode: varchar('barcode', { length: 255 }).unique().notNull(),
    distributorId: varchar('distributor_id', { length: 26 }).notNull(),
    ...timestampMixin()
})
