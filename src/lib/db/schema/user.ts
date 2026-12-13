import { userRole } from '@lib/config/user.config'
import ulid from '@lib/ulid'
import { boolean, pgEnum, pgTable, varchar } from 'drizzle-orm/pg-core'
import { timestampMixin } from './mixin'

/**
 * Enum for User Roles. Defines permissions levels for different user types.
 *
 * Values are derived from `userRole` in `user.config.ts` (single source of
 * truth): each entry's key is the stored DB value (and the UI select value),
 * its value is the label shown in the UI. `Object.keys` widens to `string[]`,
 * so the assertion restores the non-empty tuple shape Drizzle's `pgEnum` requires.
 */
export const roleEnum = pgEnum(
    'user_role',
    userRole.flatMap((ur) => Object.keys(ur)) as [string, ...string[]],
)

/**
 * Represents a system user.
 * Contains identity and authentication details.
 *
 * Columns mirror the `User` interface in `src/global.d.ts`; the `role` field
 * is constrained by `roleEnum`, whose values come from the `userRole`
 * key/value pairs in `user.config.ts`.
 */
export const user = pgTable('user', {
    id: varchar('id', { length: 26 }).primaryKey().$defaultFn(ulid.generate),

    role: roleEnum('role').notNull(),
    isActive: boolean('is_active').notNull().default(true),

    firstName: varchar('first_name', { length: 255 }).notNull(),
    middleName: varchar('middle_name', { length: 255 }),
    lastName: varchar('last_name', { length: 255 }).notNull(),
    addressLine1: varchar('address_line_1', { length: 255 }).notNull(),
    addressLine2: varchar('address_line_2', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 32 }).notNull(),

    username: varchar('username', { length: 255 }).notNull(),
    password: varchar('password', { length: 255 }).notNull(),

    ...timestampMixin()
})
