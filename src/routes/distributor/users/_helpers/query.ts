import type { Context } from 'hono';

import {
  DEFAULT_USER_LIST_QUERY,
  USER_SORT_KEYS,
  type UserListQuery,
  type UserSortDir,
  type UserSortKey,
} from '../users.handler';

/**
 * Client-side mirror of the server's Philippine phone validation
 * (see `normalizePhone` in `@lib/users/phone`): mobile
 * (9XX XXX XXXX, 09XX XXX XXXX, or +63 9XX XXX XXXX) or landline.
 * The server remains the source of truth; this only fails fast in the UI.
 */
export const PHONE_INPUT_PATTERN =
  '(?:(?:\\+?63|0)?[\\s.\\-]*)?(?:9(?:[\\s.\\-]?\\d){9}|[2-8](?:[\\s.\\-]?\\d){7,10})';

/**
 * Parse an HTMX form body into trimmed strings.
 *
 * Returns a `field` accessor that trims and defaults missing values to an
 * empty string, plus the raw parsed body for callers that need it.
 */
export const parseFields = async (c: Context) => {
  const body = await c.req.parseBody();
  const field = (name: string): string =>
    typeof body[name] === 'string' ? (body[name] as string).trim() : '';
  return { field, body };
};

/**
 * Parse the list query params (`q`, `sort`, `dir`) into a normalized
 * `UserListQuery`. Unknown `sort`/`dir` values fall back to the defaults
 * in the handler (`created_at` DESC).
 */
export const parseUserListQuery = (
  raw: Record<string, string | string[]>,
): UserListQuery => {
  const single = (name: string): string | undefined => {
    const value = raw[name];
    return Array.isArray(value) ? value[0] : value;
  };
  const sort = single('sort');
  const dir = single('dir');
  return {
    q: single('q')?.trim() ?? '',
    sort: (USER_SORT_KEYS as readonly string[]).includes(sort ?? '')
      ? (sort as UserSortKey)
      : DEFAULT_USER_LIST_QUERY.sort,
    dir:
      dir === 'asc' || dir === 'desc'
        ? (dir as UserSortDir)
        : DEFAULT_USER_LIST_QUERY.dir,
  };
};

/** Build the query string for a list link, omitting empty/default values. */
export const buildUserListQuery = (query: UserListQuery): string => {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.sort !== DEFAULT_USER_LIST_QUERY.sort)
    params.set('sort', query.sort);
  if (query.dir !== DEFAULT_USER_LIST_QUERY.dir) params.set('dir', query.dir);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
};
