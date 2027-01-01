import { and, asc, desc, eq, ilike, isNull, ne, sql } from 'drizzle-orm';

import { PAGE_SIZE } from '@lib/config/pagination.config';
import db from '@lib/db';
import { account, cabcon } from '@lib/db/schema';
import ulid from '@lib/ulid';

/** Stored `cabcon.status` boolean, as the forms encode it. */
export type CabconStatusValue = 'open' | 'closed';

export const CABCON_STATUS_LABELS: Record<CabconStatusValue, string> = {
  open: 'Open',
  closed: 'Closed',
};

export const CABCON_SORT_KEYS = [
  'created_at',
  'code_month',
  'start_date',
  'end_date',
] as const;
export type CabconSortKey = (typeof CABCON_SORT_KEYS)[number];
export type CabconSortDir = 'asc' | 'desc';

export type CabconListQuery = {
  /** Search term on codeMonth; empty = all of the distributor's cabcons. */
  q: string;
  /** Default `all`: no status filter. */
  status: CabconStatusValue | 'all';
  sort: CabconSortKey;
  dir: CabconSortDir;
  /** 1-based page number; omitted/invalid values fall back to 1. */
  page: number;
};

export const DEFAULT_CABCON_LIST_QUERY: CabconListQuery = {
  q: '',
  status: 'all',
  sort: 'created_at',
  dir: 'desc',
  page: 1,
};

/**
 * Parse the list query params into a normalized `CabconListQuery`.
 *
 * Accepts either the separate `sort`/`dir` params or the toolbar sort
 * select's composite `sort=key:dir` value. Unknown values fall back to
 * the defaults (`all` statuses, `created_at` DESC).
 */
export const parseCabconListQuery = (
  raw: Record<string, string | string[]>,
): CabconListQuery => {
  const single = (name: string): string | undefined => {
    const value = raw[name];
    return Array.isArray(value) ? value[0] : value;
  };
  let sort: CabconSortKey = DEFAULT_CABCON_LIST_QUERY.sort;
  let dir: CabconSortDir = DEFAULT_CABCON_LIST_QUERY.dir;
  const sortParam = single('sort');
  if (sortParam?.includes(':')) {
    const [key, d] = sortParam.split(':');
    if ((CABCON_SORT_KEYS as readonly string[]).includes(key))
      sort = key as CabconSortKey;
    if (d === 'asc' || d === 'desc') dir = d;
  } else {
    if ((CABCON_SORT_KEYS as readonly string[]).includes(sortParam ?? ''))
      sort = sortParam as CabconSortKey;
    const dirParam = single('dir');
    if (dirParam === 'asc' || dirParam === 'desc') dir = dirParam;
  }
  const statusParam = single('status');
  const pageParam = parseInt(single('page') ?? '', 10);
  return {
    q: single('q')?.trim() ?? '',
    status:
      statusParam === 'open' ||
      statusParam === 'closed' ||
      statusParam === 'all'
        ? statusParam
        : DEFAULT_CABCON_LIST_QUERY.status,
    sort,
    dir,
    page: Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1,
  };
};

/** Escape LIKE wildcards so `%` / `_` in a search term act as literals. */
const escapeLike = (term: string): string =>
  term.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');

const orderByFor = (sort: CabconSortKey, dir: CabconSortDir) => {
  const d = dir === 'asc' ? asc : desc;
  switch (sort) {
    case 'code_month':
      return [d(cabcon.codeMonth), desc(cabcon.createdAt), desc(cabcon.id)];
    case 'start_date':
      return [d(cabcon.startDate), desc(cabcon.createdAt), desc(cabcon.id)];
    case 'end_date':
      return [d(cabcon.endDate), desc(cabcon.createdAt), desc(cabcon.id)];
    default:
      return [d(cabcon.createdAt), d(cabcon.id)];
  }
};

/**
 * Format a `date`-mode column (a `Date` from Drizzle, or an ISO string
 * from seed-shaped data) as `yyyy-mm-dd` using local components, so the
 * rendered date is the date that was stored — never shifted by a
 * UTC/local conversion.
 */
const formatDate = (value: Date | string): string => {
  if (typeof value === 'string') return value.slice(0, 10);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
};

/**
 * Strictly parse a form `YYYY-MM-DD` value into a `Date` at UTC
 * midnight, or `null` when the shape is wrong or the calendar date
 * does not exist (e.g. `2023-02-30`).
 *
 * UTC midnight is load-bearing: Drizzle serializes `date`-mode
 * columns from the value's UTC calendar date, so a local-midnight
 * `Date` would be stored one day early in timezones east of UTC.
 * Reads come back as local-midnight `Date`s (see `formatDate`).
 */
const parseDate = (raw: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) return null;
  const parsed = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  if (
    parsed.getUTCFullYear() !== Number(match[1]) ||
    parsed.getUTCMonth() !== Number(match[2]) - 1 ||
    parsed.getUTCDate() !== Number(match[3])
  ) {
    return null;
  }
  return parsed;
};

export class ValidationError extends Error {
  readonly fields: Record<string, string>;
  constructor(fields: Record<string, string>) {
    super('Cabcon form validation failed');
    this.name = 'ValidationError';
    this.fields = fields;
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

type CabconFormData = {
  codeMonth: string;
  status: string;
  startDate: string;
  endDate: string;
};

/**
 * Validate the add/edit form payload. The form sends strings for every
 * field (select values and date inputs alike), so coercion happens
 * here, in one place. `status` is encoded `open` / `closed` by the
 * forms and mapped to the stored boolean here.
 */
const validateCabconPayload = (raw: CabconFormData) => {
  const fields: Record<string, string> = {};
  const clean = {
    codeMonth: raw.codeMonth?.trim() ?? '',
    status: raw.status?.trim() ?? '',
    startDate: raw.startDate?.trim() ?? '',
    endDate: raw.endDate?.trim() ?? '',
  };
  if (!clean.codeMonth) fields.codeMonth = 'Code Month is required.';
  else if (clean.codeMonth.length > 255)
    fields.codeMonth = 'Code Month must be at most 255 characters.';
  let status: boolean;
  if (!clean.status) {
    fields.status = 'Status is required.';
    status = true;
  } else if (clean.status === 'open') {
    status = true;
  } else if (clean.status === 'closed') {
    status = false;
  } else {
    fields.status = 'Choose a valid status.';
    status = true;
  }
  const start = clean.startDate ? parseDate(clean.startDate) : null;
  const end = clean.endDate ? parseDate(clean.endDate) : null;
  if (!clean.startDate) fields.startDate = 'Start Date is required.';
  else if (!start) fields.startDate = 'Enter a valid start date.';
  if (!clean.endDate) fields.endDate = 'End Date is required.';
  else if (!end) fields.endDate = 'Enter a valid end date.';
  if (start && end && end.getTime() < start.getTime())
    fields.endDate = 'End Date must be on or after Start Date.';
  if (Object.keys(fields).length > 0) throw new ValidationError(fields);
  return {
    codeMonth: clean.codeMonth,
    status,
    startDate: start as Date,
    endDate: end as Date,
  };
};

/**
 * List the cabcons authored by the logged-in distributor.
 *
 * Scope is by viewer: only `cabcon.author_id = <session account>` and
 * only live rows (`deletedAt IS NULL`). Search (`q`) matches
 * `codeMonth` case-insensitively; the status filter narrows to
 * open/closed cabcons when not `all`. Sorting is whitelisted and
 * pagination uses the shared `PAGE_SIZE`. Dates are returned as
 * `yyyy-mm-dd` strings for display and edit-form prefill.
 */
export const listCabcons = async (
  distributorAccountId: string,
  query: CabconListQuery,
): Promise<{
  items: Cabcon[];
  query: CabconListQuery;
  total: number;
  page: number;
  pageSize: number;
}> => {
  const q = query.q.trim();
  const status =
    query.status === 'open' ||
    query.status === 'closed' ||
    query.status === 'all'
      ? query.status
      : DEFAULT_CABCON_LIST_QUERY.status;
  const sort = (CABCON_SORT_KEYS as readonly string[]).includes(query.sort)
    ? query.sort
    : DEFAULT_CABCON_LIST_QUERY.sort;
  const dir =
    query.dir === 'asc' || query.dir === 'desc'
      ? query.dir
      : DEFAULT_CABCON_LIST_QUERY.dir;
  const page = Number.isInteger(query.page) && query.page >= 1 ? query.page : 1;
  const normalized: CabconListQuery = { q, status, sort, dir, page };

  const filters = [
    eq(cabcon.authorId, distributorAccountId),
    isNull(cabcon.deletedAt),
    ...(status !== 'all' ? [eq(cabcon.status, status === 'open')] : []),
    ...(q ? [ilike(cabcon.codeMonth, `%${escapeLike(q)}%`)] : []),
  ];
  const where = and(...filters);

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)` })
    .from(cabcon)
    .where(where);

  const rows = await db
    .select()
    .from(cabcon)
    .where(where)
    .orderBy(...orderByFor(normalized.sort, normalized.dir))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return {
    items: rows.map((row) => ({
      ...row,
      startDate: formatDate(row.startDate),
      endDate: formatDate(row.endDate),
    })) as Cabcon[],
    query: normalized,
    total: Number(total),
    page,
    pageSize: PAGE_SIZE,
  };
};

/** Create a cabcon code for the logged-in distributor's own account. */
export const createCabcon = async (
  distributorAccountId: string,
  data: CabconFormData,
): Promise<Cabcon> => {
  const accounts = await db
    .select()
    .from(account)
    .where(and(eq(account.id, distributorAccountId), isNull(account.deletedAt)))
    .limit(1);
  if (accounts.length === 0 || accounts[0].type !== 'distributor') {
    throw new NotFoundError(
      `Distributor account not found: ${distributorAccountId}`,
    );
  }

  const clean = validateCabconPayload(data);

  // The codeMonth unique constraint spans soft-deleted rows too, so
  // uniqueness is checked against every row, not just live ones.
  const taken = await db
    .select({ id: cabcon.id })
    .from(cabcon)
    .where(eq(cabcon.codeMonth, clean.codeMonth))
    .limit(1);
  if (taken.length > 0) {
    throw new ValidationError({ codeMonth: 'Code Month is already in use.' });
  }

  const rows = await db
    .insert(cabcon)
    .values({
      id: ulid.generate(),
      codeMonth: clean.codeMonth,
      status: clean.status,
      startDate: clean.startDate,
      endDate: clean.endDate,
      authorId: distributorAccountId,
    })
    .returning();
  return rows[0] as unknown as Cabcon;
};

/**
 * Update a cabcon code authored by the logged-in distributor. The
 * codeMonth stays editable so a mistyped entry can be corrected, but
 * it must stay unique across every row (soft-deleted included,
 * matching the DB unique constraint).
 */
export const updateCabcon = async (
  distributorAccountId: string,
  cabconId: string,
  data: CabconFormData,
): Promise<Cabcon> => {
  const existing = await db
    .select()
    .from(cabcon)
    .where(
      and(
        eq(cabcon.id, cabconId),
        eq(cabcon.authorId, distributorAccountId),
        isNull(cabcon.deletedAt),
      ),
    )
    .limit(1);
  if (existing.length === 0)
    throw new NotFoundError(`Cabcon not found: ${cabconId}`);

  const clean = validateCabconPayload(data);
  if (clean.codeMonth !== existing[0].codeMonth) {
    const taken = await db
      .select({ id: cabcon.id })
      .from(cabcon)
      .where(
        and(eq(cabcon.codeMonth, clean.codeMonth), ne(cabcon.id, cabconId)),
      )
      .limit(1);
    if (taken.length > 0) {
      throw new ValidationError({ codeMonth: 'Code Month is already in use.' });
    }
  }

  const rows = await db
    .update(cabcon)
    .set({
      codeMonth: clean.codeMonth,
      status: clean.status,
      startDate: clean.startDate,
      endDate: clean.endDate,
      updatedAt: new Date(),
    })
    .where(and(eq(cabcon.id, cabconId), isNull(cabcon.deletedAt)))
    .returning();
  return rows[0] as unknown as Cabcon;
};

/** Soft-delete a cabcon code authored by the session distributor. */
export const deleteCabcon = async (
  distributorAccountId: string,
  cabconId: string,
): Promise<boolean> => {
  const rows = await db
    .update(cabcon)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(cabcon.id, cabconId),
        eq(cabcon.authorId, distributorAccountId),
        isNull(cabcon.deletedAt),
      ),
    )
    .returning({ id: cabcon.id });
  return rows.length > 0;
};
