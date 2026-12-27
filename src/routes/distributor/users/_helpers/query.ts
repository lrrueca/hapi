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
 * Parse the list query params into a normalized `UserListQuery`.
 *
 * Accepts either the separate `sort`/`dir` params or the toolbar sort
 * select's composite `sort=key:dir` value. Unknown values fall back to
 * the defaults in the handler (`created_at` DESC).
 */
export const parseUserListQuery = (
  raw: Record<string, string | string[]>,
): UserListQuery => {
  const single = (name: string): string | undefined => {
    const value = raw[name];
    return Array.isArray(value) ? value[0] : value;
  };
  let sort: UserSortKey = DEFAULT_USER_LIST_QUERY.sort;
  let dir: UserSortDir = DEFAULT_USER_LIST_QUERY.dir;
  const sortParam = single('sort');
  if (sortParam?.includes(':')) {
    const [key, d] = sortParam.split(':');
    if ((USER_SORT_KEYS as readonly string[]).includes(key))
      sort = key as UserSortKey;
    if (d === 'asc' || d === 'desc') dir = d;
  } else {
    if ((USER_SORT_KEYS as readonly string[]).includes(sortParam ?? ''))
      sort = sortParam as UserSortKey;
    const dirParam = single('dir');
    if (dirParam === 'asc' || dirParam === 'desc') dir = dirParam;
  }
  return { q: single('q')?.trim() ?? '', sort, dir };
};
