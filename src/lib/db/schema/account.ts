import { accountType } from '@lib/config/account.config'
import ulid from '@lib/ulid'
import { boolean, pgEnum, pgTable, varchar } from 'drizzle-orm/pg-core'
import { timestampMixin } from './mixin'

/**
 * Enum for Account Types. Defines the specific roles permitted within the ecosystem.
 *
 * Values are derived from `accountType` in `account.config.ts` (single source
 * of truth): each entry's key is the stored DB value (and the UI select value),
 * its value is the label shown in the UI. `Object.keys` widens to `string[]`,
 * so the assertion restores the non-empty tuple shape Drizzle's `pgEnum` requires.
 */
export const typeEnum = pgEnum(
    'account_type',
    accountType.flatMap((at) => Object.keys(at)) as [string, ...string[]],
)

/**
 * Represents an organization account.
 * Supports a recursive hierarchy:
 * Distributor > Dealer > Hapistore, and Distributor > Direct Store.
 *
 * The `type` field is constrained by `typeEnum`, whose values come from the
 * `accountType` key/value pairs in `account.config.ts`.
 */
export const account = pgTable('account', {
    id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),

    type: typeEnum('type').notNull(),
    isActive: boolean('is_active').notNull().default(true),
    parentId: varchar('parent_id', { length: 26 }),
    distributorId: varchar('distributor_id', { length: 26 }),

    name: varchar('name', { length: 255 }).notNull().unique(),
    addressLine1: varchar('address_line_1', { length: 255 }).notNull(),
    addressLine2: varchar('address_line_2', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 32 }).notNull(),
    isrCode: varchar('isr_code', { length: 26 }),
    sapCode: varchar('sap_code', { length: 26 }),

    ...timestampMixin()
})
