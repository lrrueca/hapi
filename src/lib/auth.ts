import { sign, verify } from 'hono/jwt';
import { and, eq, isNull } from 'drizzle-orm'

import db from '@lib/db';
import { account, access, user } from '@lib/db/schema';

const AUTH_STRICT = process.env.AUTH_STRICT === 'true';
const JWT_SECRET = process.env.AUTHORIZATION_TOKEN_SECRET ?? 'dev-secret';
const JWT_ALG = 'HS256' as const;

/**
 * Verify a user's credentials against the database.
 *
 * In strict mode (`AUTH_STRICT=true`), the password is compared using bcrypt.
 * In dev mode, passwords are compared as plain text.
 */
export const login = async (
    username: string,
    password: string,
): Promise<User | null> => {
    const result = await db
        .select()
        .from(user)
        .where(and(eq(user.username, username), isNull(user.deletedAt)))
        .limit(1);

    const found = result[0] as unknown as User | undefined;
    if (!found) return null;

    if (AUTH_STRICT) {
        const bcrypt = await import('bcrypt');
        const valid = await bcrypt.compare(password, found.password);
        return valid ? found : null;
    }

    return password === found.password ? found : null;
};

/**
 * Sign a JWT containing the user's ID and optionally the selected account ID.
 */
export const signToken = async (
    userId: string,
    accountId?: string,
): Promise<string> => {
    const payload: Record<string, unknown> = {
        sub: userId,
        ...(accountId && { accountId }),
    };

    if (AUTH_STRICT) {
        payload.exp = Math.floor(Date.now() / 1000) + 86400; // 24 hours
    }

    return sign(payload, JWT_SECRET, JWT_ALG);
};

/**
 * Verify a JWT and return its payload, or null if invalid.
 */
export const verifyToken = async (
    token: string,
): Promise<{ sub: string; accountId?: string } | null> => {
    try {
        const payload = await verify(token, JWT_SECRET, JWT_ALG);
        return {
            sub: payload.sub as string,
            accountId: payload.accountId as string | undefined,
        };
    } catch {
        return null;
    }
};

/**
 * Fetch all accounts a user has access to, via the access join table.
 * Filters out soft-deleted accounts and access records.
 */
export const getUserAccounts = async (userId: string): Promise<Account[]> => {
    const rows = await db
        .select({ account })
        .from(access)
        .innerJoin(account, eq(access.accountId, account.id))
        .where(
            and(
                eq(access.userId, userId),
                isNull(account.deletedAt),
                isNull(access.deletedAt),
            ),
        );

    return rows.map((r) => r.account as unknown as Account);
};

/**
 * Fetch a single non-deleted account by ID.
 */
export const getAccountById = async (
    id: string,
): Promise<Account | null> => {
    const result = await db
        .select()
        .from(account)
        .where(and(eq(account.id, id), isNull(account.deletedAt)))
        .limit(1);

    return (result[0] as unknown as Account | undefined) ?? null;
};
