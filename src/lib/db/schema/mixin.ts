import { timestamp } from 'drizzle-orm/pg-core'

/**
 * Mixin for timestamp columns used across all schema tables.
 * Provides createdAt, updatedAt, and deletedAt columns with consistent typing.
 */
export function timestampMixin() {
    return {
        createdAt: timestamp('created_at', { mode: 'date' }).defaultNow().notNull(),
        updatedAt: timestamp('updated_at', { mode: 'date' }).defaultNow().notNull(),
        deletedAt: timestamp('deleted_at', { mode: 'date' })
    }
}