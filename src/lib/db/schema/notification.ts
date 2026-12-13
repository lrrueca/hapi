import { notificationStatus } from '@lib/config/notification.config'
import ulid from '@lib/ulid'
import { pgEnum, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core'
import { account } from './account'
import { timestampMixin } from './mixin'

/**
 * Enum for Notification Status. Tracks the lifecycle of a notification:
 * `unread` → `read` → `acted`. This is independent of any deployment status —
 * it describes the notification's own state from the receiver's perspective.
 *
 * Values are derived from `notificationStatus` in `notification.config.ts`
 * (single source of truth): each entry's key is the stored DB value (and the
 * UI select value), its value is the label shown in the UI. `Object.keys`
 * widens to `string[]`, so the assertion restores the non-empty tuple shape
 * Drizzle's `pgEnum` requires.
 */
export const notificationStatusEnum = pgEnum(
    'notification_status',
    notificationStatus.flatMap((ns) => Object.keys(ns)) as [string, ...string[]],
)

/**
 * A notification sent from one account to another (e.g. a distributor
 * announcing a deployment status change to the destination dealer). The
 * receiver sees it in their inbox; `link` is a relative app route to the
 * relevant page, and `readAt` is set when the receiver opens it.
 */
export const notification = pgTable('notification', {
    id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),

    senderId: varchar('sender_id', { length: 26 })
        .references(() => account.id)
        .notNull(),
    receiverId: varchar('receiver_id', { length: 26 })
        .references(() => account.id)
        .notNull(),

    status: notificationStatusEnum('status').notNull().default('unread'),
    message: varchar('message', { length: 255 }).notNull(),
    link: varchar('link', { length: 255 }).notNull(),

    readAt: timestamp('read_at', { mode: 'date' }),

    ...timestampMixin()
})
