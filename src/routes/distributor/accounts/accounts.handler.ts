import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  isNull,
  ne,
  sql,
} from 'drizzle-orm';

import { PAGE_SIZE } from '@lib/config/pagination.config';
import { userRole } from '@lib/config/user.config';
import db from '@lib/db';
import ulid from '@lib/ulid';
import {
  account,
  access,
  deployment,
  deploymentItem,
  freezer,
  freezerVariation,
  roleEnum,
  user,
} from '@lib/db/schema';
import {
  buildFilterConditions,
  buildOrderBy,
  buildScopeConditions,
  buildScopedAccountCondition,
  type AccountListQuery,
} from './_helpers/scope';

// Re-export the list-query types / constants so consumers can import them
// from the handler without caring where they live.
export type { AccountListQuery, SortDirection } from './_helpers/scope';
export { FILTERABLE_ACCOUNT_TYPES } from './_helpers/scope';

type AccountDetail = {
  account: Account;
  users: User[];
  freezers: ManageFreezer[];
};

/**
 * A freezer as rendered on the manage page: the physical unit joined with
 * its variation spec. The `freezer` table itself only stores `variationId`;
 * brand/model/capacity/unit/yearModel live on `freezer_variation`.
 */
export type ManageFreezer = {
  id: string;
  barcode: string;
  distributorId: string;
  brand: string;
  model: string;
  capacity: number;
  unit: string;
  yearModel: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
};

/**
 * Resolve the freezers currently held by an account.
 *
 * Holder is derived from deployments, not from `freezer.distributorId` (that
 * column is ownership — every unit in a branch points at the distributor).
 * The holder is the `designationId` of the freezer's most recent
 * non-cancelled, non-deleted `deployment_item` (the deployment's
 * destination). A freezer that has been deployed and then pulled out shows
 * under its new holder, and the previous holder's tab no longer lists it.
 * In-transit / pending deployments count toward the destination, since
 * that is where the unit is headed.
 *
 * Ownership is a second, independent scope check: a freezer is only
 * listed when its owning distributor (`freezer.distributorId`) is the
 * distributor at the root of the viewed account's branch. A deployment
 * designating a freezer to an account in another distributor's branch
 * never surfaces here.
 *
 * A distributor also holds every unit it owns that has never appeared on a
 * deployment item — those are still sitting in its own warehouse.
 */
const getFreezersHeldBy = async (
  accountRow: Account,
): Promise<ManageFreezer[]> => {
  // Ownership scope: a freezer may only be listed under the distributor
  // that owns it — designation alone is not sufficient, since a deployment
  // record can designate a freezer to a distributor that does not own it.
  // For a distributor account the owner is itself; for any other account
  // it is the distributor at the root of its branch.
  const ownerDistributorId =
    accountRow.type === 'distributor'
      ? accountRow.id
      : accountRow.distributorId;
  if (!ownerDistributorId) return [];

  const heldItemRows = await db
    .select({
      freezerId: deploymentItem.freezerId,
    })
    .from(deploymentItem)
    .innerJoin(deployment, eq(deployment.id, deploymentItem.deploymentId))
    .innerJoin(freezer, eq(freezer.id, deploymentItem.freezerId))
    .where(
      and(
        eq(deploymentItem.designationId, accountRow.id),
        eq(freezer.distributorId, ownerDistributorId),
        ne(deployment.status, 'cancelled'),
        isNull(deploymentItem.deletedAt),
        isNull(deployment.deletedAt),
        isNull(freezer.deletedAt),
      ),
    )
    .orderBy(desc(deployment.createdAt), desc(deploymentItem.createdAt));

  // First occurrence per freezer is the latest deployment for it.
  const heldIds: string[] = [];
  for (const row of heldItemRows) {
    if (!heldIds.includes(row.freezerId)) heldIds.push(row.freezerId);
  }

  if (accountRow.type === 'distributor') {
    const deployedRows = await db
      .selectDistinct({ freezerId: deploymentItem.freezerId })
      .from(deploymentItem)
      .where(isNull(deploymentItem.deletedAt));
    const everDeployed = new Set(deployedRows.map((r) => r.freezerId));

    const warehouseRows = await db
      .select({ id: freezer.id })
      .from(freezer)
      .where(
        and(
          eq(freezer.distributorId, accountRow.id),
          isNull(freezer.deletedAt),
        ),
      );
    for (const row of warehouseRows) {
      if (!everDeployed.has(row.id) && !heldIds.includes(row.id)) {
        heldIds.push(row.id);
      }
    }
  }

  if (heldIds.length === 0) return [];

  const rows = await db
    .select({
      id: freezer.id,
      barcode: freezer.barcode,
      distributorId: freezer.distributorId,
      brand: freezerVariation.brand,
      model: freezerVariation.model,
      capacity: freezerVariation.capacity,
      unit: freezerVariation.unit,
      yearModel: freezerVariation.yearModel,
      createdAt: freezer.createdAt,
      updatedAt: freezer.updatedAt,
      deletedAt: freezer.deletedAt,
    })
    .from(freezer)
    .innerJoin(freezerVariation, eq(freezer.variationId, freezerVariation.id))
    .where(and(inArray(freezer.id, heldIds), isNull(freezer.deletedAt)))
    .orderBy(asc(freezer.barcode));

  return rows;
};

/**
 * Account types a distributor may create through `POST /accounts`.
 *
 * `distributor` is deliberately excluded: the `type` column is a Postgres enum
 * that *includes* it, so without this whitelist a distributor could mint a new
 * distributor account stamped to itself — a privilege escalation. `hapistore` is
 * excluded because a hapistore's parent is a dealer, which this path cannot
 * supply; it has its own route that forces the type.
 */
export const CREATABLE_ACCOUNT_TYPES = ['dealer', 'direct-store'] as const;

/** Maximum lengths, mirroring the varchar limits in the Drizzle schema. */
const FIELD_LIMITS = {
  name: 255,
  addressLine1: 255,
  addressLine2: 255,
  phone: 32,
  isrCode: 26,
  sapCode: 26,
} as const;

/**
 * Minimum lengths for address fields, mirroring the DB CHECK constraints in
 * `schema/account.ts` and the client-side `minlength` in the form. Kept in sync
 * across all three so a short address is rejected at the handler, not just the
 * browser (which a non-browser client bypasses) or the database (a 500).
 *
 * Phone is intentionally absent here: `normalizePhone` below is the phone
 * validator (a valid Philippine number is inherently long enough), so a separate
 * min-length check would be redundant and would clobber the more helpful format
 * error. The DB still enforces a floor via `account_phone_min_length` as
 * defense in depth.
 */
const FIELD_MIN_LENGTHS = {
  addressLine1: 5,
  addressLine2: 5,
} as const;

/**
 * Normalize a Philippine phone number to the standard format: `+63 9XX-XXX-XXXX`.
 *
 * Accepts a wide range of input formats and converts them to a canonical
 * representation. The national prefix (`0`), country code (`+63`/`63`), and any
 * separators (spaces, dashes, dots) are all optional — a bare subscriber number
 * is enough:
 * - Mobile: `9178338989`, `917-833-8989`, `917 833 8989`, `09178338989`,
 *   `+639178338989`, `639178338989` → `+63 917-833-8989`
 * - Landline: `212345678`, `0212345678`, `+63212345678` → `+63 2 1234-5678`
 *
 * Returns `null` if the input cannot be normalized to a valid PH phone number.
 */
const normalizePhone = (input: string): string | null => {
  // Strip all non-digit characters except leading +
  const cleaned = input.replace(/[^+\d]/g, '');

  // Extract country code and number. A bare number (no +63/63/0 prefix) is
  // treated as already-national, so `9178338989` works without a prefix.
  let countryCode = '';
  let number = cleaned;

  if (cleaned.startsWith('+63')) {
    countryCode = '+63';
    number = cleaned.slice(3);
  } else if (cleaned.startsWith('63')) {
    countryCode = '+63';
    number = cleaned.slice(2);
  } else if (cleaned.startsWith('0')) {
    countryCode = '+63';
    number = cleaned.slice(1);
  } else {
    // No prefix: assume the digits are already the national number.
    countryCode = '+63';
    number = cleaned;
  }

  // A bare number must still look like a PH number: mobile starts with 9,
  // landline with 2-8. Reject anything else (e.g. leading 1, or empty).
  if (!/^[2-9]/.test(number)) return null;

  // Validate and format based on number type
  // Mobile: starts with 9, followed by 9 digits (total 10 after country code)
  if (number.startsWith('9') && number.length === 10) {
    // Format: +63 9XX-XXX-XXXX
    const area = number.slice(0, 3);
    const first = number.slice(3, 6);
    const second = number.slice(6, 10);
    return `${countryCode} ${area}-${first}-${second}`;
  }

  // Landline: starts with 2-8 (area code), followed by 7-9 digits
  // Common area codes: 2 (Manila), 32 (Central Luzon), 381 (Baguio), etc.
  if (/^[2-8]/.test(number) && number.length >= 8 && number.length <= 11) {
    // Determine area code length based on total length and starting digit
    let areaCode: string;
    let subscriber: string;

    if (number.startsWith('2') && number.length === 9) {
      // Manila: 2 + 8 digits (e.g., 212345678 → 2 1234-5678)
      areaCode = '2';
      subscriber = number.slice(1);
    } else if (number.length === 9) {
      // 1-digit area code + 7-digit subscriber (e.g., 31234567 → 3 123-4567)
      areaCode = number.slice(0, 1);
      subscriber = number.slice(1);
    } else if (number.length === 10) {
      // Could be: 1-digit area + 8-digit subscriber (Manila: 212345678 → 2 1234-5678)
      //       or: 2-digit area + 7-digit subscriber (e.g., 321234567 → 32 123-4567)
      // Manila always uses 1-digit area code
      if (number.startsWith('2')) {
        areaCode = '2';
        subscriber = number.slice(1);
      } else {
        areaCode = number.slice(0, 2);
        subscriber = number.slice(2);
      }
    } else if (number.length === 11) {
      // 2-digit area code + 8-digit subscriber (e.g., 3212345678 → 32 1234-5678)
      areaCode = number.slice(0, 2);
      subscriber = number.slice(2);
    } else {
      // Fallback: use first 2 digits as area code
      areaCode = number.slice(0, 2);
      subscriber = number.slice(2);
    }

    // Format subscriber number based on length
    if (subscriber.length === 8) {
      return `${countryCode} ${areaCode} ${subscriber.slice(0, 4)}-${subscriber.slice(4)}`;
    } else if (subscriber.length === 7) {
      return `${countryCode} ${areaCode} ${subscriber.slice(0, 3)}-${subscriber.slice(3)}`;
    }
  }

  // Cannot normalize
  return null;
};

/**
 * Raised when user input fails validation.
 *
 * Distinct from a database error so the route can answer **400** with the field
 * messages instead of leaking a raw Postgres failure as an unhandled 500.
 */
export class ValidationError extends Error {
  readonly fields: Record<string, string>;

  constructor(fields: Record<string, string>) {
    super('Account form validation failed');
    this.name = 'ValidationError';
    this.fields = fields;
  }
}

/** Raised when a `:id` target is missing or outside the caller's branch. */
export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

/** Cleaned payload shape returned by `validateAccountPayload`. */
type CleanAccountFields = {
  name: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  isrCode: string | null;
  sapCode: string | null;
};

/**
 * Human-friendly labels for each form field, keyed by the field name used in
 * validation errors. The UI shows these messages verbatim under each input, so
 * the wording here is user-facing copy, not a log line — prefer plain language
 * over the raw field key.
 */
const FIELD_LABELS: Record<string, string> = {
  type: 'Account Type',
  name: 'Account Name',
  addressLine1: 'Address Line 1',
  addressLine2: 'Address Line 2',
  phone: 'Phone No.',
  sapCode: 'SAP Code',
  isrCode: 'ISR Code',
};

/** Look up a field's display label, falling back to the raw key. */
const fieldLabel = (key: string): string => FIELD_LABELS[key] ?? key;

/**
 * Validate and normalise an account create/update payload.
 *
 * Trims every field, rejects empty required values, enforces the schema's
 * column widths, and coerces blank optional codes to `null`. Length and
 * emptiness checks live here — not in the database — because `''` satisfies
 * `NOT NULL`, so the DB would happily store a zero-length name.
 *
 * Returns the cleaned fields (plus `type` when one was required and validated);
 * throws `ValidationError` listing every problem at once so the form can show
 * all of them in a single round trip.
 */
const validateAccountPayload = (
  raw: CleanAccountFields,
  opts: { requireType?: boolean; type?: string } = {},
): CleanAccountFields & { type?: string } => {
  const errors: Record<string, string> = {};
  const trimmed = {
    name: raw.name.trim(),
    addressLine1: raw.addressLine1.trim(),
    addressLine2: raw.addressLine2.trim(),
    phone: raw.phone.trim(),
    isrCode: raw.isrCode?.trim() || null,
    sapCode: raw.sapCode?.trim() || null,
  };

  // Required fields must be non-empty after trimming.
  for (const key of [
    'name',
    'addressLine1',
    'addressLine2',
    'phone',
  ] as const) {
    if (!trimmed[key]) errors[key] = `${fieldLabel(key)} is required.`;
  }

  // Minimum lengths for address fields, mirroring the DB CHECK constraints
  // and the client-side minlength. Only checked when the field is present
  // (a missing field is already flagged as required above).
  for (const [key, min] of Object.entries(FIELD_MIN_LENGTHS) as [
    keyof typeof FIELD_MIN_LENGTHS,
    number,
  ][]) {
    const value = trimmed[key];
    if (value && value.length < min) {
      errors[key] = `${fieldLabel(key)} must be at least ${min} characters.`;
    }
  }

  // Normalize phone number to standard format: +63 9XX-XXX-XXXX
  if (trimmed.phone) {
    const normalized = normalizePhone(trimmed.phone);
    if (normalized) {
      trimmed.phone = normalized;
    } else {
      errors.phone =
        'Enter a valid Philippine number, e.g. 917-833-8989 or 0917-833-8989.';
    }
  }

  // Length limits, matching the varchar widths in the schema.
  for (const [key, max] of Object.entries(FIELD_LIMITS) as [
    keyof typeof FIELD_LIMITS,
    number,
  ][]) {
    const value = trimmed[key];
    if (value && value.length > max) {
      errors[key] = `${fieldLabel(key)} must be ${max} characters or fewer.`;
    }
  }

  // The type must be one a distributor is allowed to create.
  if (opts.requireType) {
    const type = (opts.type ?? '').trim();
    if (!(CREATABLE_ACCOUNT_TYPES as readonly string[]).includes(type)) {
      errors.type = `Choose a valid account type (${CREATABLE_ACCOUNT_TYPES.join(', ')}).`;
    }
  }

  if (Object.keys(errors).length > 0) throw new ValidationError(errors);

  // `type` is only present when the caller required it, so it is narrowed
  // above by the whitelist check before we get here.
  return opts.requireType
    ? { ...trimmed, type: (opts.type ?? '').trim() }
    : { ...trimmed };
};

/** Result of a paginated account-list query. */
export type AccountListResult = {
  items: Account[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/**
 * List the accounts in the distributor's branch, scoped to the distributor's
 * account id from the session context (`c.get('accountId')`).
 *
 * The query is built in three readable steps — scope, filters, ordering — then
 * run as a page + a count in parallel. Returns the page of items plus the total
 * count so the caller can render pagination.
 */
export const getAllAccounts = async (
  distributorAccountId: string,
  filters: AccountListQuery = {},
): Promise<AccountListResult> => {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.max(1, filters.limit ?? PAGE_SIZE);

  // 1. Scope: which accounts belong to this distributor's branch.
  const scope = buildScopeConditions(distributorAccountId);
  // 2. Filters: search / type / active.
  const filter = buildFilterConditions(filters);
  // 3. Ordering: the requested sort column + direction.
  const orderBy = buildOrderBy(filters);

  // Combine scope + filters into the single WHERE clause both queries share.
  const where = filter ? and(scope, filter) : scope;

  const [rows, totalResult] = await Promise.all([
    db
      .select()
      .from(account)
      .where(where)
      .orderBy(orderBy)
      .limit(limit)
      .offset((page - 1) * limit),
    db.select({ value: count() }).from(account).where(where),
  ]);

  const total = totalResult[0]?.value ?? 0;

  return {
    // SAFETY: Drizzle returns the full `account` row shape selected above,
    // which structurally matches the global `Account` alias.
    items: rows as unknown as Account[],
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
};

/**
 * Payload accepted when creating a new account.
 *
 * `distributorId` and `parentId` are set automatically by the backend:
 * `distributorId` is the logged-in distributor, and `parentId` is the
 * distributor itself (all accounts in the branch hang under the distributor).
 */
export type NewAccount = {
  type: string;
  name: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  isrCode: string | null;
  sapCode: string | null;
};

/**
 * Payload accepted when updating an existing account.
 */
export type AccountUpdate = {
  name: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  isrCode: string | null;
  sapCode: string | null;
  isActive: boolean;
};

/**
 * Create a new account within the logged-in distributor's branch.
 *
 * `distributorId` and `parentId` are both set automatically: `distributorId`
 * is the logged-in distributor, and `parentId` is the distributor itself. The
 * id is generated with the app's ULID helper.
 *
 * The submitted `type` is validated against `CREATABLE_ACCOUNT_TYPES` before
 * insert, so a distributor cannot create a distributor (or anything else the
 * enum allows but this route should not).
 */
/**
 * Raise `ValidationError` if the name is already taken.
 *
 * `account.name` carries a DB-level unique constraint, so a duplicate used to
 * surface as an unhandled Postgres `23505` — a raw 500 with a stack trace. Checking
 * up front turns that into a field-level 400 the form can display.
 *
 * Scope: duplicates are rejected **globally**, matching the unique constraint on
 * `account.name`, which is not scoped to a branch. Soft-deleted rows still occupy
 * the name at the DB level, so they count too — otherwise the insert would fail
 * anyway with the same 500.
 */
const assertNameAvailable = async (name: string): Promise<void> => {
  const clash = await db
    .select({ id: account.id })
    .from(account)
    .where(eq(account.name, name))
    .limit(1);

  if (clash.length > 0) {
    throw new ValidationError({
      name: 'An account with this name already exists.',
    });
  }
};

/**
 * Raise `ValidationError` if the name is already taken **by another account**.
 *
 * Unlike `assertNameAvailable`, this excludes `excludeId` so an update that keeps
 * its own name does not collide with itself.
 */
const assertNameAvailableFor = async (
  name: string,
  excludeId: string,
): Promise<void> => {
  const clash = await db
    .select({ id: account.id })
    .from(account)
    .where(and(eq(account.name, name), sql`${account.id} <> ${excludeId}`))
    .limit(1);

  if (clash.length > 0) {
    throw new ValidationError({
      name: 'An account with this name already exists.',
    });
  }
};

export const createAccount = async (
  distributorAccountId: string,
  data: NewAccount,
): Promise<Account> => {
  const clean = validateAccountPayload(data, {
    requireType: true,
    type: data.type,
  });

  // `requireType` guarantees `type` is present and whitelist-checked, so the
  // enum column below receives a defined value.
  const type = clean.type as (typeof CREATABLE_ACCOUNT_TYPES)[number];

  await assertNameAvailable(clean.name);

  const rows = await db
    .insert(account)
    .values({
      id: ulid.generate(),
      type,
      parentId: distributorAccountId,
      distributorId: distributorAccountId,
      name: clean.name,
      addressLine1: clean.addressLine1,
      addressLine2: clean.addressLine2,
      phone: clean.phone,
      isrCode: clean.isrCode,
      sapCode: clean.sapCode,
    })
    .returning();

  // SAFETY: `.returning()` yields the full inserted `account` row.
  return rows[0] as unknown as Account;
};

/**
 * Create a new hapistore account under a dealer.
 *
 * The account type is forced to "hapistore", `parentId` is set to the dealer
 * (`dealerAccountId`), and `distributorId` is set to the logged-in distributor.
 * The dealer is verified to belong to the distributor's branch before insert.
 */
export const createHapistore = async (
  distributorAccountId: string,
  dealerAccountId: string,
  data: Omit<NewAccount, 'type'>,
): Promise<Account> => {
  const clean = validateAccountPayload(data);

  // Verify the dealer is a valid parent: it must be a real dealer inside the
  // distributor's own branch. Scoping on `distributorId` (not `parentId`) is
  // what stops a forged parent id from grafting an account into another
  // branch — see AGENTS.md, "A parent reference must be validated on write".
  const dealer = await db
    .select({ id: account.id })
    .from(account)
    .where(
      and(
        eq(account.id, dealerAccountId),
        eq(account.type, 'dealer'),
        eq(account.distributorId, distributorAccountId),
        isNull(account.deletedAt),
      ),
    )
    .limit(1);

  if (dealer.length === 0) {
    throw new NotFoundError(
      `Dealer not found or not in branch: ${dealerAccountId}`,
    );
  }

  await assertNameAvailable(clean.name);

  const rows = await db
    .insert(account)
    .values({
      id: ulid.generate(),
      type: 'hapistore',
      parentId: dealerAccountId,
      distributorId: distributorAccountId,
      name: clean.name,
      addressLine1: clean.addressLine1,
      addressLine2: clean.addressLine2,
      phone: clean.phone,
      isrCode: clean.isrCode,
      sapCode: clean.sapCode,
    })
    .returning();

  // SAFETY: `.returning()` yields the full inserted `account` row.
  return rows[0] as unknown as Account;
};

/**
 * Update an existing account.
 *
 * Updates only editable fields; `type`, `parentId`, and `distributorId` are
 * immutable through this handler. Stamps `updatedAt`.
 *
 * The target must belong to the caller's branch: `distributorAccountId` scopes
 * the UPDATE, so an account in another branch simply matches no row and the
 * edit is refused rather than silently applied across branches.
 */
export const updateAccount = async (
  distributorAccountId: string,
  id: string,
  data: AccountUpdate,
): Promise<Account | undefined> => {
  const clean = validateAccountPayload(data);

  // Reject a rename onto a name another account already holds. Excluding `id`
  // means keeping the current name is a no-op rather than a self-collision.
  // Without this, the DB's unique constraint fires as an unhandled 500.
  await assertNameAvailableFor(clean.name, id);

  const rows = await db
    .update(account)
    .set({
      name: clean.name,
      addressLine1: clean.addressLine1,
      addressLine2: clean.addressLine2,
      phone: clean.phone,
      isrCode: clean.isrCode,
      sapCode: clean.sapCode,
      isActive: data.isActive,
      updatedAt: new Date(),
    })
    .where(buildScopedAccountCondition(distributorAccountId, id))
    .returning();

  // SAFETY: `.returning()` yields the full updated `account` row.
  return rows[0] ? (rows[0] as unknown as Account) : undefined;
};

/**
 * Soft-delete an account.
 *
 * Records are never hard-deleted (see AGENTS.md): this stamps `deletedAt`
 * instead of removing the row. The account disappears from list queries that
 * filter on `deletedAt IS NULL`.
 *
 * Scoped to the caller's branch, so a forged id cannot delete an account that
 * belongs to another distributor. Returns `false` when nothing matched —
 * either the account is already deleted or it is not yours.
 */
export const deleteAccount = async (
  distributorAccountId: string,
  id: string,
): Promise<boolean> => {
  // Guard: an account with live child accounts (e.g. hapistores under a
  // dealer) must not be soft-deleted while they still point at it — their
  // parentId would dangle and the subtree would become unreachable. Callers
  // delete the children first. Freezers and users are not blockers: freezer
  // ownership is recorded on the distributor and user access simply stops
  // resolving once the account is soft-deleted.
  const children = await db
    .select({ id: account.id })
    .from(account)
    .where(and(eq(account.parentId, id), isNull(account.deletedAt)))
    .limit(1);

  if (children.length > 0) {
    throw new ValidationError({
      id: 'Account has child accounts. Delete or reassign the children first.',
    });
  }

  const rows = await db
    .update(account)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(buildScopedAccountCondition(distributorAccountId, id))
    .returning({ id: account.id });

  return rows.length > 0;
};

/**
 * Fetch a single account together with the users and freezers that belong to it.
 *
 * Users are linked via the `access` join table (`accountId` → `userId`).
 * Freezers are owned by the distributor, so for sub-tiers (dealer / hapistore /
 * direct-store) we resolve the owning distributor via the account's
 * `distributorId`; a distributor owns its own freezers.
 */
export const getAccountData = async (
  distributorAccountId: string,
  id: string,
): Promise<AccountDetail> => {
  // Fetch the account, scoped to the caller's branch. An id outside the
  // branch matches nothing and raises NotFoundError, so the manage page
  // cannot be used to read another distributor's accounts.
  const accountRows = await db
    .select()
    .from(account)
    .where(buildScopedAccountCondition(distributorAccountId, id))
    .limit(1);

  if (accountRows.length === 0)
    throw new NotFoundError(`Account not found: ${id}`);
  // SAFETY: full `account` row selected above; structurally an `Account`.
  const accountRow = accountRows[0] as unknown as Account;

  // Fetch users linked to this account via the access join table.
  // Newest first, so a just-added user lands at the top of the tab.
  const userRows = await db
    .select({ user })
    .from(access)
    .innerJoin(user, eq(access.userId, user.id))
    .where(and(eq(access.accountId, id), isNull(user.deletedAt)))
    .orderBy(desc(user.createdAt), desc(user.id));

  // SAFETY: each row is the full `user` entity projected by the select above,
  // so it structurally satisfies the global `User` alias.
  const users = userRows.map((r) => r.user as unknown as User);

  const freezers = await getFreezersHeldBy(accountRow);

  return { account: accountRow, users, freezers };
};

/**
 * Users of a single account (manage page "Users" tab).
 *
 * A user is created together with its `access` row linking it to the
 * account, in one transaction, so a user can never exist without account
 * access (or vice versa). Roles are tier-scoped: a user of a dealer account
 * may only hold `dealer-*` roles, and so on. Usernames are globally unique
 * among live users because login resolves a username across all accounts.
 * `username` is immutable after creation, and `password` is never
 * collected on edit — it is set only to `DEFAULT_USER_PASSWORD`
 * (bcrypt-hashed) on create and on an explicit reset, until the user
 * changes it after first login.
 */

/**
 * Password assigned to newly created users, from the
 * `DEFAULT_USER_PASSWORD` environment variable (gitignored `.env`). The
 * create form collects no password; the backend bcrypt-hashes it (cost 10)
 * and the user is expected to change it after first login. No fallback
 * value in code — a missing variable fails fast at startup, like `DB_URL`.
 */
const DEFAULT_USER_PASSWORD = process.env.DEFAULT_USER_PASSWORD;

if (!DEFAULT_USER_PASSWORD) {
  throw new Error('DEFAULT_USER_PASSWORD is not set.');
}

const USER_MAX_LENGTHS = {
  firstName: 255,
  middleName: 255,
  lastName: 255,
  addressLine1: 255,
  addressLine2: 255,
  phone: 32,
  username: 255,
  password: 255,
} as const;

const USER_LABELS: Record<string, string> = {
  firstName: 'First Name',
  middleName: 'Middle Name',
  lastName: 'Last Name',
  addressLine1: 'Address Line 1',
  addressLine2: 'Address Line 2',
  phone: 'Phone',
  username: 'Username',
  password: 'Password',
  role: 'Role',
};

const ROLE_VALUES = new Set(userRole.flatMap((entry) => Object.keys(entry)));

const tierOf = (accountType: string): string =>
  accountType === 'direct-store' ? 'direct-store' : accountType;

const assertRoleForTier = (
  role: string,
  accountType: string,
  /** On edit, the user's current role may be out-of-tier (access is
   *  many-to-many, so one global role cannot match every account). Allow
   *  re-submitting it unchanged; only changing to a different out-of-tier
   *  role is rejected. */
  currentRole?: string,
) => {
  if (role === currentRole) return;
  if (!ROLE_VALUES.has(role) || !role.startsWith(`${tierOf(accountType)}-`)) {
    throw new ValidationError({
      role: `Role must be a ${tierOf(accountType)} role.`,
    });
  }
};

const assertScopedAccount = async (
  distributorAccountId: string,
  accountId: string,
): Promise<Account> => {
  const rows = await db
    .select()
    .from(account)
    .where(buildScopedAccountCondition(distributorAccountId, accountId))
    .limit(1);
  if (rows.length === 0) {
    throw new NotFoundError(`Account not found: ${accountId}`);
  }
  return rows[0] as unknown as Account;
};

const assertUsernameAvailable = async (username: string) => {
  const rows = await db
    .select({ id: user.id })
    .from(user)
    .where(and(eq(user.username, username), isNull(user.deletedAt)))
    .limit(1);
  if (rows.length > 0) {
    throw new ValidationError({ username: 'Username is already taken.' });
  }
};

/** Live users linked to one account via the `access` join table.
 *
 * Newest first (`created_at` DESC, ULID `id` as tie-breaker) so a
 * just-added user is the first row rendered in the Users tab.
 */
export const getAccountUsers = async (accountId: string): Promise<User[]> => {
  const rows = await db
    .select({ user })
    .from(access)
    .innerJoin(user, eq(access.userId, user.id))
    .where(and(eq(access.accountId, accountId), isNull(user.deletedAt)))
    .orderBy(desc(user.createdAt), desc(user.id));
  return rows.map((r) => r.user as unknown as User);
};

export type NewAccountUser = {
  firstName: string;
  middleName: string | null;
  lastName: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  username: string;
  password: string;
  role: string;
};

const validateUserPayload = (
  raw: NewAccountUser,
  accountType: string,
  {
    requirePassword,
    currentRole,
  }: { requirePassword: boolean; currentRole?: string },
) => {
  const fields: Record<string, string> = {};
  const clean = { ...raw };
  for (const key of [
    'firstName',
    'lastName',
    'addressLine1',
    'addressLine2',
    'phone',
    'username',
  ] as const) {
    clean[key] = raw[key]?.trim() ?? '';
  }
  clean.middleName = raw.middleName?.trim() || null;

  const required = requirePassword
    ? ([
        'firstName',
        'lastName',
        'addressLine1',
        'addressLine2',
        'phone',
        'username',
        'password',
      ] as const)
    : ([
        'firstName',
        'lastName',
        'addressLine1',
        'addressLine2',
        'phone',
        'username',
      ] as const);
  for (const key of required) {
    if (!clean[key]) fields[key] = `${USER_LABELS[key]} is required.`;
  }
  for (const key of ['addressLine1', 'addressLine2'] as const) {
    if (clean[key] && clean[key].length < 5) {
      fields[key] = `${USER_LABELS[key]} must be at least 5 characters.`;
    }
  }
  for (const [key, max] of Object.entries(USER_MAX_LENGTHS) as Array<
    [keyof NewAccountUser, number]
  >) {
    if (clean[key] && clean[key].length > max) {
      fields[key as string] =
        `${USER_LABELS[key]} must be at most ${max} characters.`;
    }
  }
  if (clean.username && clean.username.length < 3) {
    fields.username = 'Username must be at least 3 characters.';
  }
  if (requirePassword && clean.password && clean.password.length < 8) {
    fields.password = 'Password must be at least 8 characters.';
  }
  if (clean.phone && !fields.phone) {
    const normalized = normalizePhone(clean.phone);
    if (!normalized) {
      fields.phone = 'Enter a valid Philippine phone number.';
    } else {
      clean.phone = normalized;
    }
  }
  if (Object.keys(fields).length > 0) throw new ValidationError(fields);
  assertRoleForTier(raw.role, accountType, currentRole);
  return clean;
};

export const createAccountUser = async (
  distributorAccountId: string,
  accountId: string,
  data: NewAccountUser,
): Promise<User> => {
  const target = await assertScopedAccount(distributorAccountId, accountId);
  // No password is collected on create: fall back to the backend default.
  // An explicitly supplied password (e.g. a direct API call) still has to
  // meet the minimum length; the default is exempt because it is set
  // server-side, not typed by an admin.
  const explicitPassword = data.password?.trim();
  const clean = validateUserPayload(
    { ...data, password: explicitPassword || DEFAULT_USER_PASSWORD },
    target.type,
    { requirePassword: false },
  );
  if (explicitPassword && explicitPassword.length < 8) {
    throw new ValidationError({
      password: 'Password must be at least 8 characters.',
    });
  }
  await assertUsernameAvailable(clean.username);

  const bcrypt = await import('bcrypt');
  const hash = await bcrypt.hash(clean.password, 10);

  const rows = await db.transaction(async (tx) => {
    const inserted = await tx
      .insert(user)
      .values({
        id: ulid.generate(),
        firstName: clean.firstName,
        middleName: clean.middleName,
        lastName: clean.lastName,
        addressLine1: clean.addressLine1,
        addressLine2: clean.addressLine2,
        phone: clean.phone,
        username: clean.username,
        password: hash,
        role: clean.role as (typeof roleEnum.enumValues)[number],
        isActive: true,
      })
      .returning();
    await tx.insert(access).values({
      id: ulid.generate(),
      userId: inserted[0].id,
      accountId,
    });
    return inserted;
  });

  return rows[0] as unknown as User;
};

export const updateAccountUser = async (
  distributorAccountId: string,
  accountId: string,
  userId: string,
  data: Omit<NewAccountUser, 'password'> & {
    isActive?: boolean;
  },
): Promise<User> => {
  const target = await assertScopedAccount(distributorAccountId, accountId);
  const existing = await db
    .select({ role: user.role })
    .from(user)
    .where(
      and(
        eq(user.id, userId),
        isNull(user.deletedAt),
        sql`exists (
          select 1 from access
          where access.user_id = ${user.id}
            and access.account_id = ${accountId}
            and access.deleted_at is null
        )`,
      ),
    )
    .limit(1);
  if (existing.length === 0) {
    throw new NotFoundError(`User not found for account: ${userId}`);
  }
  // No password is collected on edit; the placeholder keeps the shared
  // validator's shape, and the password hash is left untouched below.
  const clean = validateUserPayload({ ...data, password: '' }, target.type, {
    requirePassword: false,
    currentRole: existing[0].role,
  });

  const rows = await db
    .update(user)
    .set({
      firstName: clean.firstName,
      middleName: clean.middleName,
      lastName: clean.lastName,
      addressLine1: clean.addressLine1,
      addressLine2: clean.addressLine2,
      phone: clean.phone,
      role: clean.role as (typeof roleEnum.enumValues)[number],
      isActive: data.isActive ?? true,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(user.id, userId),
        isNull(user.deletedAt),
        sql`exists (
          select 1 from access
          where access.user_id = ${user.id}
            and access.account_id = ${accountId}
            and access.deleted_at is null
        )`,
      ),
    )
    .returning();

  if (rows.length === 0) {
    throw new NotFoundError(`User not found for account: ${userId}`);
  }

  return rows[0] as unknown as User;
};

/**
 * Reset a user's password to `DEFAULT_USER_PASSWORD` (bcrypt-hashed,
 * cost 10), scoped to the caller's branch and to an account the user
 * actually has access to — the same guards as `updateAccountUser` /
 * `deleteAccountUser`. Returns `false` when nothing matched (unknown
 * user, soft-deleted, or no live `access` row for the account).
 *
 * Used by the Reset Password button in the manage page's Users-tab edit
 * drawer; the edit form itself no longer collects a password.
 */
export const resetAccountUserPassword = async (
  distributorAccountId: string,
  accountId: string,
  userId: string,
): Promise<boolean> => {
  await assertScopedAccount(distributorAccountId, accountId);

  const bcrypt = await import('bcrypt');
  const hash = await bcrypt.hash(DEFAULT_USER_PASSWORD, 10);
  const rows = await db
    .update(user)
    .set({ password: hash, updatedAt: new Date() })
    .where(
      and(
        eq(user.id, userId),
        isNull(user.deletedAt),
        sql`exists (
          select 1 from access
          where access.user_id = ${user.id}
            and access.account_id = ${accountId}
            and access.deleted_at is null
        )`,
      ),
    )
    .returning({ id: user.id });

  return rows.length > 0;
};

/** Soft-delete a user linked to the given account. */
export const deleteAccountUser = async (
  distributorAccountId: string,
  accountId: string,
  userId: string,
): Promise<boolean> => {
  await assertScopedAccount(distributorAccountId, accountId);

  const rows = await db
    .update(user)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(user.id, userId),
        isNull(user.deletedAt),
        sql`exists (
          select 1 from access
          where access.user_id = ${user.id}
            and access.account_id = ${accountId}
            and access.deleted_at is null
        )`,
      ),
    )
    .returning({ id: user.id });

  return rows.length > 0;
};
