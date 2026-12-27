import { PAGE_SIZE } from '@lib/config/pagination.config';
import type { Context } from 'hono';
import type { AccountListQuery, SortDirection } from './scope';
import { SORTABLE_COLUMNS } from './scope';

/**
 * Client-side mirror of the server's Philippine phone validation
 * (see `normalizePhone` in `accounts.handler.ts`): mobile
 * (9XX XXX XXXX, 09XX XXX XXXX, or +63 9XX XXX XXXX) or landline.
 * The server remains the source of truth; this only fails fast in the UI.
 */
export const PHONE_INPUT_PATTERN =
  '(?:(?:\\+?63|0)?[\\s.\\-]*)?(?:9(?:[\\s.\\-]?\\d){9}|[2-8](?:[\\s.\\-]?\\d){7,10})';
export const PHONE_INPUT_TITLE =
  'Philippine mobile (9XX XXX XXXX, 09XX XXX XXXX, or +63 9XX XXX XXXX) or landline (2XXXXXXX, 02 XXXX XXXX)';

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
 * Parse the `isActive` query value into a boolean filter.
 *
 * The toolbar submits a radio group (`true` = active only, `false` = idle only,
 * `''` = all). Returns `undefined` for "all", meaning no filter. A repeated
 * value is tolerated: the first explicit `true`/`false` wins.
 */
const parseIsActive = (
  raw: string | string[] | undefined,
): boolean | undefined => {
  const values = Array.isArray(raw) ? raw : [raw];
  const value = values.find((v) => v === 'true' || v === 'false');
  return value === undefined ? undefined : value === 'true';
};

/**
 * Parse the list query params (`q`, `type`, `isActive`, `sort`, `dir`, `page`)
 * into handler filters.
 *
 * `q` is the free-text search term. `type` may be repeated
 * (`?type=dealer&type=hapistore`) for multi-select; a single value is also
 * accepted. `isActive` is a tri-state checkbox: present-and-checked = active
 * only, present-and-unchecked = idle only, absent = both. Invalid sort /
 * direction values fall back to defaults.
 */
export const parseListQuery = (
  query: Record<string, string | string[] | undefined>,
): AccountListQuery => {
  const filters: AccountListQuery = {};

  // Free-text search (name / address / phone).
  const search = String(query.q ?? '').trim();
  if (search) filters.search = search;

  // Account types (multi-select).
  const rawTypes = query.type;
  const types = (
    Array.isArray(rawTypes) ? rawTypes : rawTypes ? [rawTypes] : []
  )
    .map((t) => String(t).trim())
    .filter(Boolean);
  if (types.length > 0) filters.types = types;

  // Active flag. The toolbar sends a radio group: `true` = active only,
  // `false` = idle only, `''` (the "All" option) or absent = both.
  //
  // The empty value must be ignored explicitly — otherwise the "All" radio
  // would be read as a filter on the falsy string and hide active accounts.
  const isActive = parseIsActive(query.isActive);
  if (isActive !== undefined) filters.isActive = isActive;

  // Sort: a single composite `sort=column:direction` value (as sent by
  // the toolbar's sort select), falling back to separate `sort` + `dir`
  // params for legacy URLs. Both parts are whitelisted.
  const rawSort = String(query.sort ?? '').trim();
  const [compositeKey, compositeDir] = rawSort.split(':');
  if (
    compositeDir !== undefined &&
    (SORTABLE_COLUMNS as readonly string[]).includes(compositeKey) &&
    (compositeDir === 'asc' || compositeDir === 'desc')
  ) {
    filters.sort = compositeKey as AccountListQuery['sort'];
    filters.direction = compositeDir as SortDirection;
  } else {
    if ((SORTABLE_COLUMNS as readonly string[]).includes(rawSort)) {
      filters.sort = rawSort as AccountListQuery['sort'];
    }
    const dir = String(query.dir ?? '').trim();
    if (dir === 'asc' || dir === 'desc') {
      filters.direction = dir as SortDirection;
    }
  }

  // Pagination (1-based).
  const page = Number.parseInt(String(query.page ?? ''), 10);
  if (Number.isFinite(page) && page > 0) filters.page = page;
  filters.limit = PAGE_SIZE;

  return filters;
};

/**
 * Build a query string preserving the current filters / sort / pagination,
 * overriding the given keys. Used by the toolbar and pagination links so
 * state survives across interactions.
 *
 * Keys set to `undefined` or `""` in `overrides` are removed from the result.
 */
export const buildQuery = (
  current: AccountListQuery,
  overrides: Record<string, string | undefined>,
): string => {
  const params = new URLSearchParams();

  if (current.search) params.set('q', current.search);
  const types = current.types ?? [];
  for (const t of types) params.append('type', t);
  if (current.isActive !== undefined) {
    params.set('isActive', current.isActive ? 'true' : 'false');
  }
  if (current.sort) params.set('sort', current.sort);
  if (current.direction) params.set('dir', current.direction);
  if (current.page && current.page > 1)
    params.set('page', String(current.page));

  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || value === '') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  }

  const qs = params.toString();
  return qs ? `?${qs}` : '';
};
