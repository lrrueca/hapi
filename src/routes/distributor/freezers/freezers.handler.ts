import { and, asc, desc, eq, ilike, isNull, ne, or, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

import { PAGE_SIZE } from '@lib/config/pagination.config';
import {
  freezerBrands,
  freezerCapacities,
  freezerModels,
} from '@lib/config/freezer.config';
import db from '@lib/db';
import {
  account,
  deployment,
  deploymentItem,
  freezer,
  freezerVariation,
} from '@lib/db/schema';
import ulid from '@lib/ulid';

export type FreezerDataProps = {
  freezer: Freezer;
  account: Account;
  deployment: {
    /** Latest deployment's date (ISO `yyyy-mm-dd`); `''` when never deployed. */
    date: string;
    status: FreezerDeploymentStatus;
  };
};

/**
 * Where a freezer currently sits, derived from its most recent
 * `deployment_item` (see `deploymentStatusCase`). The designation is
 * where the freezer is now:
 * - `warehouse`: brand new (no deployment history), or the latest
 *   item designates the logged-in distributor itself.
 * - `deployed`: the latest item designates another account — the
 *   freezer is no longer in the distributor's warehouse.
 * - `in-transit-pullout`: latest item is a `pullout` not yet received
 *   (its designation is the distributor it is returning to).
 * - `subject-for-pullout`: latest item flags the freezer for return.
 */
export type FreezerDeploymentStatus =
  'warehouse' | 'deployed' | 'in-transit-pullout' | 'subject-for-pullout';

export const FREEZER_DEPLOYMENT_STATUSES = [
  'warehouse',
  'deployed',
  'in-transit-pullout',
  'subject-for-pullout',
] as const;

export const FREEZER_DEPLOYMENT_STATUS_LABELS: Record<
  FreezerDeploymentStatus,
  string
> = {
  warehouse: 'In Warehouse',
  deployed: 'Deployed',
  'in-transit-pullout': 'In-Transit (Pullout)',
  'subject-for-pullout': 'Subject for Pullout',
};

export const FREEZER_SORT_KEYS = [
  'created_at',
  'brand',
  'model',
  'capacity',
  'year_model',
  'barcode',
] as const;
export type FreezerSortKey = (typeof FREEZER_SORT_KEYS)[number];
export type FreezerSortDir = 'asc' | 'desc';

export type FreezerListQuery = {
  /** Search term on barcode, brand, or model; empty = all owned freezers. */
  q: string;
  /** Default `warehouse`: the distributor's own stock comes first. */
  deploymentStatus: FreezerDeploymentStatus | 'all';
  /** Single-value filters; `''` = all. */
  model: string;
  brand: string;
  capacity: string;
  yearModel: string;
  sort: FreezerSortKey;
  dir: FreezerSortDir;
  /** 1-based page number; omitted/invalid values fall back to 1. */
  page: number;
};

export const DEFAULT_FREEZER_LIST_QUERY: FreezerListQuery = {
  q: '',
  deploymentStatus: 'warehouse',
  model: '',
  brand: '',
  capacity: '',
  yearModel: '',
  sort: 'created_at',
  dir: 'desc',
  page: 1,
};

/**
 * Parse the list query params into a normalized `FreezerListQuery`.
 *
 * Accepts either the separate `sort`/`dir` params or the toolbar sort
 * select's composite `sort=key:dir` value. Unknown values fall back to
 * the defaults (`warehouse` first, `created_at` DESC).
 */
export const parseFreezerListQuery = (
  raw: Record<string, string | string[]>,
): FreezerListQuery => {
  const single = (name: string): string | undefined => {
    const value = raw[name];
    return Array.isArray(value) ? value[0] : value;
  };
  let sort: FreezerSortKey = DEFAULT_FREEZER_LIST_QUERY.sort;
  let dir: FreezerSortDir = DEFAULT_FREEZER_LIST_QUERY.dir;
  const sortParam = single('sort');
  if (sortParam?.includes(':')) {
    const [key, d] = sortParam.split(':');
    if ((FREEZER_SORT_KEYS as readonly string[]).includes(key))
      sort = key as FreezerSortKey;
    if (d === 'asc' || d === 'desc') dir = d;
  } else {
    if ((FREEZER_SORT_KEYS as readonly string[]).includes(sortParam ?? ''))
      sort = sortParam as FreezerSortKey;
    const dirParam = single('dir');
    if (dirParam === 'asc' || dirParam === 'desc') dir = dirParam;
  }
  const statusParam = single('deploymentStatus');
  const pageParam = parseInt(single('page') ?? '', 10);
  return {
    q: single('q')?.trim() ?? '',
    deploymentStatus:
      statusParam === 'all' ||
      (FREEZER_DEPLOYMENT_STATUSES as readonly string[]).includes(
        statusParam ?? '',
      )
        ? (statusParam as FreezerListQuery['deploymentStatus'])
        : DEFAULT_FREEZER_LIST_QUERY.deploymentStatus,
    model: single('model') ?? '',
    brand: single('brand') ?? '',
    capacity: single('capacity') ?? '',
    yearModel: single('yearModel') ?? '',
    sort,
    dir,
    page: Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1,
  };
};

/** Escape LIKE wildcards so `%` / `_` in a search term act as literals. */
const escapeLike = (term: string): string =>
  term.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');

const orderByFor = (sort: FreezerSortKey, dir: FreezerSortDir) => {
  const d = dir === 'asc' ? asc : desc;
  switch (sort) {
    case 'brand':
      return [
        d(freezerVariation.brand),
        desc(freezer.createdAt),
        desc(freezer.id),
      ];
    case 'model':
      return [
        d(freezerVariation.model),
        desc(freezer.createdAt),
        desc(freezer.id),
      ];
    case 'capacity':
      return [
        d(freezerVariation.capacity),
        desc(freezer.createdAt),
        desc(freezer.id),
      ];
    case 'year_model':
      return [
        d(freezerVariation.yearModel),
        desc(freezer.createdAt),
        desc(freezer.id),
      ];
    case 'barcode':
      return [d(freezer.barcode), desc(freezer.createdAt), desc(freezer.id)];
    default:
      return [d(freezer.createdAt), d(freezer.id)];
  }
};

const FREEZER_LABELS: Record<string, string> = {
  model: 'Model',
  capacity: 'Capacity',
  brand: 'Brand',
  yearModel: 'Year Model',
  barcode: 'Barcode',
};

const MODEL_VALUES = new Set(
  freezerModels.flatMap((entry) => Object.keys(entry)),
);
const BRAND_VALUES = new Set(
  freezerBrands.flatMap((entry) => Object.keys(entry)),
);
const CAPACITY_VALUES = new Set(freezerCapacities.map(String));

export class ValidationError extends Error {
  readonly fields: Record<string, string>;
  constructor(fields: Record<string, string>) {
    super('Freezer form validation failed');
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

type FreezerFormData = {
  model: string;
  capacity: string;
  brand: string;
  yearModel: string;
  barcode: string;
};

/**
 * Validate the add/edit form payload. The form sends strings for every
 * field (select values and number inputs alike), so coercion happens
 * here, in one place.
 */
const validateFreezerPayload = (raw: FreezerFormData) => {
  const fields: Record<string, string> = {};
  const clean = {
    model: raw.model?.trim() ?? '',
    capacity: raw.capacity?.trim() ?? '',
    brand: raw.brand?.trim() ?? '',
    yearModel: raw.yearModel?.trim() ?? '',
    barcode: raw.barcode?.trim() ?? '',
  };
  if (!clean.model) fields.model = 'Model is required.';
  else if (!MODEL_VALUES.has(clean.model))
    fields.model = 'Choose a valid model.';
  if (!clean.capacity) fields.capacity = 'Capacity is required.';
  else if (!CAPACITY_VALUES.has(clean.capacity))
    fields.capacity = 'Choose a valid capacity.';
  if (!clean.brand) fields.brand = 'Brand is required.';
  else if (!BRAND_VALUES.has(clean.brand))
    fields.brand = 'Choose a valid brand.';
  let yearModel = 0;
  if (!clean.yearModel) fields.yearModel = 'Year Model is required.';
  else {
    yearModel = parseInt(clean.yearModel, 10);
    if (!Number.isInteger(yearModel) || yearModel < 1900 || yearModel > 2100)
      fields.yearModel = 'Enter a valid year between 1900 and 2100.';
  }
  if (!clean.barcode) fields.barcode = 'Barcode is required.';
  else if (clean.barcode.length > 255)
    fields.barcode = 'Barcode must be at most 255 characters.';
  if (Object.keys(fields).length > 0) throw new ValidationError(fields);
  return {
    model: clean.model,
    capacity: Number(clean.capacity),
    brand: clean.brand,
    yearModel,
    barcode: clean.barcode,
  };
};

/** The unit is not collected by the form; every unit on record is `cu`. */
const DEFAULT_UNIT = 'cu';

/**
 * Find the variation for a spec, inserting it when none exists. The
 * schema deliberately has no unique constraint on the spec (the same
 * brand/model/capacity can legitimately be manufactured across model
 * years), so duplicates are prevented here instead — callers must run
 * this inside a transaction.
 */
const findOrCreateVariation = async (
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  spec: { brand: string; model: string; capacity: number; yearModel: number },
) => {
  const existing = await tx
    .select({ id: freezerVariation.id })
    .from(freezerVariation)
    .where(
      and(
        eq(freezerVariation.brand, spec.brand),
        eq(freezerVariation.model, spec.model),
        eq(freezerVariation.capacity, spec.capacity),
        eq(freezerVariation.unit, DEFAULT_UNIT),
        eq(freezerVariation.yearModel, spec.yearModel),
        isNull(freezerVariation.deletedAt),
      ),
    )
    .limit(1);
  if (existing.length > 0) return existing[0].id;
  const inserted = await tx
    .insert(freezerVariation)
    .values({
      id: ulid.generate(),
      brand: spec.brand,
      model: spec.model,
      capacity: spec.capacity,
      unit: DEFAULT_UNIT,
      yearModel: spec.yearModel,
    })
    .returning({ id: freezerVariation.id });
  return inserted[0].id;
};

/**
 * SQL `CASE` classifying a freezer by its latest `deployment_item`
 * (`latest` = the row-numbered subquery, `rn = 1`). A fresh template
 * is built per call so it can be used in both `select` and `where`.
 */
const deploymentStatusCase = (
  latest: ReturnType<typeof latestDeploymentSubquery>,
  distributorAccountId: string,
) => sql<FreezerDeploymentStatus>`case
  when ${latest.freezerId} is null then 'warehouse'
  when ${latest.status} = 'cancelled' then 'warehouse'
  when ${latest.deploymentType} = 'subject-for-pullout' then 'subject-for-pullout'
  when ${latest.deploymentType} = 'pullout' and ${latest.received} = false then 'in-transit-pullout'
  when ${latest.designationId} = ${distributorAccountId} then 'warehouse'
  else 'deployed' end`;

/** Most recent `deployment_item` per freezer, one row per freezer. */
const latestDeploymentSubquery = () =>
  db
    .select({
      freezerId: deploymentItem.freezerId,
      status: deploymentItem.status,
      received: deploymentItem.received,
      designationId: deploymentItem.designationId,
      deploymentType: deployment.deploymentType,
      deploymentDate: deployment.deploymentDate,
      rn: sql<number>`row_number() over (partition by ${deploymentItem.freezerId} order by ${deploymentItem.createdAt} desc, ${deploymentItem.id} desc)`.as(
        'rn',
      ),
    })
    .from(deploymentItem)
    .innerJoin(deployment, eq(deploymentItem.deploymentId, deployment.id))
    .as('latest_deployment');

/**
 * List the freezers owned by the logged-in distributor.
 *
 * Scope is by viewer: only `freezer.distributor_id = <session account>`
 * and only live rows (`deletedAt IS NULL`). The reusable spec
 * (brand/model/capacity/unit/year) comes from `freezer_variation`, joined
 * via `variation_id`. The card's account is the latest item's
 * designation (where the freezer is now), falling back to the owning
 * distributor when never deployed.
 * Search (`q`) matches barcode, brand, or model case-insensitively;
 * single-value filters narrow by model/brand/capacity/year. The default
 * view is `warehouse` (brand new, plus pullouts `received` back at the
 * distributor); `deploymentStatus` switches to deployed, in-transit
 * pullouts, or subject-for-pullout. Sorting is whitelisted.
 */
export const listFreezers = async (
  distributorAccountId: string,
  query: FreezerListQuery,
): Promise<{
  items: FreezerDataProps[];
  query: FreezerListQuery;
  total: number;
  page: number;
  pageSize: number;
}> => {
  const q = query.q.trim();
  const deploymentStatus =
    query.deploymentStatus === 'all' ||
    (FREEZER_DEPLOYMENT_STATUSES as readonly string[]).includes(
      query.deploymentStatus,
    )
      ? query.deploymentStatus
      : DEFAULT_FREEZER_LIST_QUERY.deploymentStatus;
  const sort = (FREEZER_SORT_KEYS as readonly string[]).includes(query.sort)
    ? query.sort
    : DEFAULT_FREEZER_LIST_QUERY.sort;
  const dir =
    query.dir === 'asc' || query.dir === 'desc'
      ? query.dir
      : DEFAULT_FREEZER_LIST_QUERY.dir;
  const page = Number.isInteger(query.page) && query.page >= 1 ? query.page : 1;
  const normalized: FreezerListQuery = {
    q,
    deploymentStatus,
    model: MODEL_VALUES.has(query.model) ? query.model : '',
    brand: BRAND_VALUES.has(query.brand) ? query.brand : '',
    capacity: CAPACITY_VALUES.has(query.capacity) ? query.capacity : '',
    yearModel: Number.isInteger(parseInt(query.yearModel, 10))
      ? query.yearModel
      : '',
    sort,
    dir,
    page,
  };

  const latest = latestDeploymentSubquery();

  const filters = [
    eq(freezer.distributorId, distributorAccountId),
    isNull(freezer.deletedAt),
    isNull(freezerVariation.deletedAt),
    isNull(account.deletedAt),
    ...(normalized.model ? [eq(freezerVariation.model, normalized.model)] : []),
    ...(normalized.brand ? [eq(freezerVariation.brand, normalized.brand)] : []),
    ...(normalized.capacity
      ? [eq(freezerVariation.capacity, Number(normalized.capacity))]
      : []),
    ...(normalized.yearModel
      ? [eq(freezerVariation.yearModel, parseInt(normalized.yearModel, 10))]
      : []),
    ...(q
      ? [
          or(
            ilike(freezer.barcode, `%${escapeLike(q)}%`),
            ilike(freezerVariation.brand, `%${escapeLike(q)}%`),
            ilike(freezerVariation.model, `%${escapeLike(q)}%`),
          )!,
        ]
      : []),
    ...(deploymentStatus !== 'all'
      ? [
          sql`${deploymentStatusCase(latest, distributorAccountId)} = ${deploymentStatus}`,
        ]
      : []),
  ];
  const where = and(...filters);

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)` })
    .from(freezer)
    .innerJoin(freezerVariation, eq(freezer.variationId, freezerVariation.id))
    .innerJoin(account, eq(freezer.distributorId, account.id))
    .leftJoin(latest, and(eq(latest.freezerId, freezer.id), eq(latest.rn, 1)))
    .where(where);

  // The account the freezer is at now: the latest item's designation,
  // falling back to the owning distributor when never deployed.
  const designatedAccount = alias(account, 'designated_account');
  const rows = await db
    .select({
      freezer,
      variation: freezerVariation,
      account,
      designatedAccount,
      deploymentStatus: deploymentStatusCase(latest, distributorAccountId),
      deploymentDate: latest.deploymentDate,
    })
    .from(freezer)
    .innerJoin(freezerVariation, eq(freezer.variationId, freezerVariation.id))
    .innerJoin(account, eq(freezer.distributorId, account.id))
    .leftJoin(latest, and(eq(latest.freezerId, freezer.id), eq(latest.rn, 1)))
    .leftJoin(designatedAccount, eq(designatedAccount.id, latest.designationId))
    .where(where)
    .orderBy(...orderByFor(normalized.sort, normalized.dir))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  // SAFETY: each row projects the full `freezer` / `account` tables,
  // which structurally match the global `Freezer` / `Account` aliases;
  // the spec fields are flattened onto the freezer for the card.
  return {
    items: rows.map(
      (r) =>
        ({
          freezer: {
            ...r.freezer,
            model: r.variation.model,
            capacity: r.variation.capacity,
            unit: r.variation.unit,
            brand: r.variation.brand,
            yearModel: r.variation.yearModel,
          },
          account: r.designatedAccount ?? r.account,
          deployment: {
            date: r.deploymentDate
              ? r.deploymentDate.toISOString().slice(0, 10)
              : '',
            status: r.deploymentStatus,
          },
        }) as unknown as FreezerDataProps,
    ),
    query: normalized,
    total: Number(total),
    page,
    pageSize: PAGE_SIZE,
  };
};

/** Create a freezer unit for the logged-in distributor's own account. */
export const createFreezer = async (
  distributorAccountId: string,
  data: FreezerFormData,
): Promise<Freezer> => {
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

  const clean = validateFreezerPayload(data);

  // The barcode unique constraint spans soft-deleted rows too, so
  // uniqueness is checked against every row, not just live ones.
  const taken = await db
    .select({ id: freezer.id })
    .from(freezer)
    .where(eq(freezer.barcode, clean.barcode))
    .limit(1);
  if (taken.length > 0) {
    throw new ValidationError({ barcode: 'Barcode is already in use.' });
  }

  const inserted = await db.transaction(async (tx) => {
    const variationId = await findOrCreateVariation(tx, clean);
    const rows = await tx
      .insert(freezer)
      .values({
        id: ulid.generate(),
        variationId,
        barcode: clean.barcode,
        distributorId: distributorAccountId,
      })
      .returning();
    return rows;
  });

  return inserted[0] as unknown as Freezer;
};

/**
 * Update a freezer's spec. The barcode is editable so a mistyped
 * entry can be corrected, but it must stay unique across every row
 * (soft-deleted included, matching the DB unique constraint).
 */
export const updateFreezer = async (
  distributorAccountId: string,
  freezerId: string,
  data: FreezerFormData,
): Promise<Freezer> => {
  const existing = await db
    .select({ freezer, variation: freezerVariation })
    .from(freezer)
    .innerJoin(freezerVariation, eq(freezer.variationId, freezerVariation.id))
    .where(
      and(
        eq(freezer.id, freezerId),
        eq(freezer.distributorId, distributorAccountId),
        isNull(freezer.deletedAt),
      ),
    )
    .limit(1);
  if (existing.length === 0)
    throw new NotFoundError(`Freezer not found: ${freezerId}`);

  const clean = validateFreezerPayload(data);
  if (clean.barcode !== existing[0].freezer.barcode) {
    const taken = await db
      .select({ id: freezer.id })
      .from(freezer)
      .where(and(eq(freezer.barcode, clean.barcode), ne(freezer.id, freezerId)))
      .limit(1);
    if (taken.length > 0) {
      throw new ValidationError({ barcode: 'Barcode is already in use.' });
    }
  }

  const specChanged =
    clean.brand !== existing[0].variation.brand ||
    clean.model !== existing[0].variation.model ||
    clean.capacity !== existing[0].variation.capacity ||
    clean.yearModel !== existing[0].variation.yearModel;

  const rows = await db.transaction(async (tx) => {
    const variationId = specChanged
      ? await findOrCreateVariation(tx, clean)
      : existing[0].freezer.variationId;
    return tx
      .update(freezer)
      .set({
        variationId,
        barcode: clean.barcode,
        updatedAt: new Date(),
      })
      .where(and(eq(freezer.id, freezerId), isNull(freezer.deletedAt)))
      .returning();
  });

  return rows[0] as unknown as Freezer;
};

/** Soft-delete a freezer owned by the session distributor. */
export const deleteFreezer = async (
  distributorAccountId: string,
  freezerId: string,
): Promise<boolean> => {
  const rows = await db
    .update(freezer)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(freezer.id, freezerId),
        eq(freezer.distributorId, distributorAccountId),
        isNull(freezer.deletedAt),
      ),
    )
    .returning({ id: freezer.id });
  return rows.length > 0;
};
