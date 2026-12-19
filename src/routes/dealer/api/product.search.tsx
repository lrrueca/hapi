import { Context } from 'hono';
import _ from 'lodash';
import db, { t } from '@lib/db';
import { eq, and, gt, isNull, sql, SQL, asc, ilike } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import payload from '@lib/payload';
import z from 'zod';

const LIMIT = 20;

const schema = z.object({
  query: z.string().optional(),
  brands: z.array(z.string()).optional(),
  badges: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  nextCursor: z.ulid().or(z.null()).optional(),
  limit: z.number().optional(),
});

export default async (c: Context) => {
  const data = await payload(c, schema);
  const { query, brands, badges, tags, nextCursor, limit = LIMIT } = data;

  const variation = alias(t.productVariation, 'variation');

  const conditions: SQL[] = [
    isNull(t.product.deletedAt),
    isNull(variation.deletedAt),
  ];

  if (query) {
    conditions.push(ilike(t.product.name, `%${query}%`));
  }

  if (nextCursor) {
    conditions.push(gt(t.product.id, nextCursor));
  }

  if (brands && !_.isEmpty(brands)) {
    conditions.push(
      sql`LOWER(${t.product.brand}) IN (${sql.join(
        brands.map((brand: string) => sql`LOWER(${brand})`),
        sql`, `,
      )})`,
    );
  }

  if (badges && !_.isEmpty(badges)) {
    conditions.push(
      sql`LOWER(${variation.badge}) IN (${sql.join(
        badges.map((badge: string) => sql`LOWER(${badge})`),
        sql`, `,
      )})`,
    );
  }

  if (tags && !_.isEmpty(tags)) {
    const chunks = sql.join(
      tags.map((tag: string) => sql`LOWER(${tag})`),
      sql`, `,
    );

    conditions.push(
      sql`EXISTS (
        SELECT 1
        FROM jsonb_array_elements_text(${t.product.tags}) AS tag
        WHERE LOWER(tag) IN (${chunks})
        )`,
    );
  }

  let result = await db
    .select({
      product: t.product,
      variation: _.pick(variation, [
        'weight',
        'weightUnit',
        'packaging',
        'badge',
        'imageUrl',
        'price',
        'isAvailable',
      ]),
    })
    .from(t.product)
    .leftJoin(variation, eq(variation.productId, t.product.id))
    .where(and(...conditions))
    .orderBy(asc(t.product.id))
    .limit(limit + 1);

  const hasMore = result.length > limit;

  // We have fetched x + 1 number of records.
  // But we only return the first x.
  // The extra record is just used to determine
  // whether there is more record to load.

  result = result.slice(0, limit);
  let lastId: null | string = null;

  if (result && result.length > 0) {
    lastId = _.last(result)!.product.id;
  }

  const products = _.map(result, (x) => ({
    ...x.product,
    ...x.variation,
  }));

  return c.json({
    data: {
      products,
      hasMore,
      nextCursor: hasMore ? lastId : null,
    },
  });
};
