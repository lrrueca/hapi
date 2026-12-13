import type { Context, Next } from 'hono';
import { getCookie } from 'hono/cookie';

import { verifyToken } from '@lib/auth';

/**
 * Middleware that verifies the JWT from the `token` httpOnly cookie.
 * Attaches `userId` and (if present) `accountId` to the Hono context.
 *
 * Does NOT require `accountId` — safe for use on the account selection page.
 */
export const authMiddleware = async (c: Context, next: Next) => {
    const token = getCookie(c, 'token');
    if (!token) return c.redirect('/');

    const payload = await verifyToken(token);
    if (!payload) return c.redirect('/');

    c.set('userId', payload.sub);
    if (payload.accountId) {
        c.set('accountId', payload.accountId);
    }

    await next();
};

/**
 * Middleware that checks the `accountId` is present in the context
 * (set by `authMiddleware` from the JWT payload).
 *
 * If missing, redirects to the account selection page.
 * Apply after `authMiddleware` on all protected routes.
 */
export const accountMiddleware = async (c: Context, next: Next) => {
    const accountId = c.get('accountId');
    if (!accountId) return c.redirect('/login/select-account');

    await next();
};