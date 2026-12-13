import { cabconItemStatus } from '@lib/config/cabcon.config'
import ulid from '@lib/ulid'
import { boolean, date, pgEnum, pgTable, varchar } from 'drizzle-orm/pg-core'
import { account } from './account'
import { freezer } from './freezer'
import { timestampMixin } from './mixin'

/**
 * Enum for Cabcon Item Status. Tracks the reconciliation state of a reported
 * freezer line item under a distributor's code of the month.
 *
 * Values are derived from `cabconItemStatus` in `cabcon.config.ts` (single
 * source of truth): each entry's key is the stored DB value (and the UI select
 * value), its value is the label shown in the UI. `Object.keys` widens to
 * `string[]`, so the assertion restores the non-empty tuple shape Drizzle's
 * `pgEnum` requires.
 */
export const cabconItemStatusEnum = pgEnum(
    'cabcon_item_status',
    cabconItemStatus.flatMap((s) => Object.keys(s)) as [string, ...string[]],
)

/** Default status for new cabcon items (first entry in the config). */
const DEFAULT_CABCON_ITEM_STATUS = cabconItemStatus
    .flatMap((s) => Object.keys(s))[0] as string;

/**
 * A "code of the month" record published by a distributor account. It opens a
 * reporting window (from startDate until endDate) for dealers/hapistore accounts
 * to report their freezers. `status` is stored as a boolean (true = open,
 * false = closed), matching the `Cabcon` interface and the Open/Closed UI forms.
 */
export const cabcon = pgTable('cabcon', {
    id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),
    codeMonth: varchar('code_month', { length: 255 }).notNull().unique(),
    status: boolean('status').notNull().default(true),
    startDate: date('start_date', { mode: 'date' }).defaultNow().notNull(),
    endDate: date('end_date', { mode: 'date' }).notNull(),
    authorId: varchar('author_id', { length: 26 })
        .references(() => account.id)
        .notNull(),
    ...timestampMixin()
})

/**
 * A line item within a cabcon, tracking a single freezer unit reported by a
 * reporting account (dealer / hapistore) under a distributor's code of the month.
 */
export const cabconItem = pgTable('cabcon_item', {
    id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),
    cabconId: varchar('cabcon_id', { length: 26 })
        .references(() => cabcon.id)
        .notNull(),
    accountId: varchar('account_id', { length: 26 })
        .references(() => account.id)
        .notNull(),
    freezerId: varchar('freezer_id', { length: 26 })
        .references(() => freezer.id)
        .notNull(),
    status: cabconItemStatusEnum('status')
        .notNull()
        .default(DEFAULT_CABCON_ITEM_STATUS),
    ...timestampMixin()
})
