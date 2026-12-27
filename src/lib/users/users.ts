import { and, desc, eq, isNull, sql } from 'drizzle-orm';

import { userRole } from '@lib/config/user.config';
import db from '@lib/db';
import ulid from '@lib/ulid';
import { account, access, roleEnum, user } from '@lib/db/schema';

import { NotFoundError, ValidationError } from './errors';
import { normalizePhone } from './phone';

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
    .where(
      and(
        eq(account.id, accountId),
        eq(account.distributorId, distributorAccountId),
        isNull(account.deletedAt),
      ),
    )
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

/**
 * Insert a user and its `access` link for an already scope-checked
 * account, in one transaction. Shared by `createAccountUser` (child
 * accounts) and `createDistributorUser` (the session account itself),
 * which differ only in how they resolve and scope the target account.
 */
const insertUserForAccount = async (
  accountId: string,
  accountType: string,
  data: NewAccountUser,
): Promise<User> => {
  // No password is collected on create: fall back to the backend default.
  // An explicitly supplied password (e.g. a direct API call) still has to
  // meet the minimum length; the default is exempt because it is set
  // server-side, not typed by an admin.
  const explicitPassword = data.password?.trim();
  const clean = validateUserPayload(
    { ...data, password: explicitPassword || DEFAULT_USER_PASSWORD },
    accountType,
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

export const createAccountUser = async (
  distributorAccountId: string,
  accountId: string,
  data: NewAccountUser,
): Promise<User> => {
  const target = await assertScopedAccount(distributorAccountId, accountId);
  return insertUserForAccount(accountId, target.type, data);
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

/**
 * Create a user on the logged-in distributor's own account
 * (`/distributor/users` "Add User For This Account").
 *
 * Unlike `createAccountUser` (which targets a child account inside the
 * branch, `account.distributorId = distributorAccountId`), the target
 * here is the session account itself, whose own `distributorId` is
 * null — so scope is `account.id = distributorAccountId` plus
 * `deletedAt IS NULL`. The role must be a `distributor-*` role, which
 * `validateUserPayload` enforces against the target account's type.
 * No password is collected; the backend default is used, as in
 * `createAccountUser`.
 */
export const createDistributorUser = async (
  distributorAccountId: string,
  data: NewAccountUser,
): Promise<User> => {
  const rows = await db
    .select()
    .from(account)
    .where(and(eq(account.id, distributorAccountId), isNull(account.deletedAt)))
    .limit(1);
  if (rows.length === 0) {
    throw new NotFoundError(`Account not found: ${distributorAccountId}`);
  }
  return insertUserForAccount(distributorAccountId, rows[0].type, data);
};
