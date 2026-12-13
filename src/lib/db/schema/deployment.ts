import {
    deploymentStatus,
    deploymentType,
} from '@lib/config/deployment.config'
import ulid from '@lib/ulid'
import { boolean, date, index, pgEnum, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core'
import { account } from './account'
import { freezer } from './freezer'
import { timestampMixin } from './mixin'

/**
 * Enum for Deployment Status. Tracks the single logistics state of a
 * deployment record (and of its line items), shared with the order status
 * vocabulary.
 *
 * Values are derived from `deploymentStatus` in `deployment.config.ts`
 * (single source of truth): each entry's key is the stored DB value (and the
 * UI select value), its value is the label shown in the UI. `Object.keys`
 * widens to `string[]`, so the assertion restores the non-empty tuple shape
 * Drizzle's `pgEnum` requires.
 */
export const deploymentStatusEnum = pgEnum(
    'deployment_status',
    deploymentStatus.flatMap((ds) => Object.keys(ds)) as [string, ...string[]],
)

/**
 * Enum for Deployment Type. Distinguishes an outbound asset shipment
 * (`deployment`) from asset returns (`pullout`, `subject-for-pullout`) where
 * a child account sends its freezers back to the distributor.
 *
 * Values are derived from `deploymentType` in `deployment.config.ts` using
 * the same key/value pattern as `deploymentStatusEnum`.
 */
export const deploymentTypeEnum = pgEnum(
    'deployment_type',
    deploymentType.flatMap((dt) => Object.keys(dt)) as [string, ...string[]],
)

/**
 * A deployment shipment moved from an origin account to a destination
 * account. The `deploymentType` discriminator decides the direction:
 * `deployment` is outbound (distributor → dealer / direct-store, dealer →
 * hapistore); `pullout` and `subject-for-pullout` are returns from a child
 * account back to the distributor. The deployment carries a single `status`
 * (the origin's view of the shipment); the destination-side state is
 * announced to the destination account via a notification row rather than
 * stored here. A single deployment batches many `deploymentItem` rows, each
 * tracking one freezer unit under a designation.
 */
export const deployment = pgTable(
    'deployment',
    {
        id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),
        originId: varchar('origin_id', { length: 26 })
            .references(() => account.id)
            .notNull(),
        deploymentType: deploymentTypeEnum('deployment_type').notNull(),
        status: deploymentStatusEnum('status').notNull(),
        destinationId: varchar('destination_id', { length: 26 })
            .references(() => account.id)
            .notNull(),
        destinationAddressLine1: varchar('destination_address_line_1', {
            length: 255,
        }).notNull(),
        destinationAddressLine2: varchar('destination_address_line_2', {
            length: 255,
        }).notNull(),
        deploymentDate: date('deployment_date', { mode: 'date' }),
        ...timestampMixin()
    },
    (t) => [
        index('deployment_origin_type_status_date_idx').on(
            t.originId,
            t.deploymentType,
            t.status,
            t.deploymentDate,
        ),
    ],
)

/**
 * A line item within a deployment, tracking a single freezer unit (via `freezerId`).
 * The `status` column tracks the logistics lifecycle; the `received` / `receivedAt`
 * pair records the delivery fact — whether this specific unit was actually received
 * and accepted by the destination. A short delivery leaves the missing units
 * `received: false` / `receivedAt: null` so the shortfall stays visible for
 * reconciliation or a follow-up shipment.
 */
export const deploymentItem = pgTable('deployment_item', {
    id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),
    deploymentId: varchar('deployment_id', { length: 26 })
        .references(() => deployment.id)
        .notNull(),
    designationId: varchar('designation_id', { length: 26 })
        .references(() => account.id)
        .notNull(),
    freezerId: varchar('freezer_id', { length: 26 })
        .references(() => freezer.id)
        .notNull(),
    status: deploymentStatusEnum('status').notNull(),
    received: boolean('received').notNull().default(false),
    receivedAt: timestamp('received_at', { withTimezone: true }),
    ...timestampMixin()
})
