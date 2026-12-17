import { accountType } from '@lib/config/account.config';
import ulid from '@lib/ulid';
import { sql } from 'drizzle-orm';
import { boolean, check, pgEnum, pgTable, varchar } from 'drizzle-orm/pg-core';
import { timestampMixin } from './mixin';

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
);

/**
 * Represents an organization account.
 * Supports a recursive hierarchy:
 * Distributor > Dealer > Hapistore, and Distributor > Direct Store.
 *
 * The `type` field is constrained by `typeEnum`, whose values come from the
 * `accountType` key/value pairs in `account.config.ts`.
 */
export const account = pgTable(
  'account',
  {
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

    ...timestampMixin(),
  },
  (table) => [
    // Minimum length constraints to prevent empty/short values at the DB level.
    // The address constraints mirror the client-side minlength={5} in the form
    // and the handler's FIELD_MIN_LENGTHS, so a short address is rejected at the
    // handler rather than surfacing as a 500 from the database.
    // NOTE: Postgres has no `varchar >= integer` operator, so the minimum
    // length must be expressed via length() rather than a direct comparison.
    check(
      'account_address_line_1_min_length',
      sql`length(${table.addressLine1}) >= 5`,
    ),
    check(
      'account_address_line_2_min_length',
      sql`length(${table.addressLine2}) >= 5`,
    ),
    // Phone: defense in depth. `normalizePhone` in the handler is the real
    // validator (a valid Philippine number is always >= 14 chars once stored as
    // `+63 ...`), and the form's pattern rejects bad input client-side. This
    // floor catches empty/garbage values that somehow bypass both, without
    // risking a false rejection of any valid normalized number.
    check('account_phone_min_length', sql`length(${table.phone}) >= 7`),
  ],
);
