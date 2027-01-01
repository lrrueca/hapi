import payload from '@/lib/payload';
import { Context } from 'hono';
import _ from 'lodash';
import z from 'zod';
import db, { t } from '@lib/db';
import { eq, isNull, and, inArray } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

const schema = z.object({
  items: z
    .array(
      z.object({
        id: z.ulid(),
        quantity: z.number(),
      }),
    )
    .min(1),
});

export default async (c: Context) => {
  const data = await payload(c, schema);

  const product = alias(t.product, 'product');
  const variation = alias(t.productVariation, 'variation');

  const conditions = [
    inArray(t.product.id, _.map(data.items, 'id')),
    isNull(t.product.deletedAt),
    isNull(variation.deletedAt),
  ];

  const result = await db
    .select()
    .from(t.product)
    .leftJoin(variation, eq(variation.productId, product.id))
    .where(and(...conditions));

  const items = _.values(
    _.reduce(
      result,
      (acc, row) => {
        const productId = row.product.id;
        const quantity = _.find(data.items, { id: productId })?.quantity ?? 0;

        if (!acc[productId]) {
          acc[productId] = {
            ...row.product,
            quantity,
            variation: row.variation,
          };
        }

        return acc;
      },
      {} as Json,
    ),
  );

  return c.json({
    data: { items },
  });
};
