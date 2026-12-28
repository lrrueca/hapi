import { Context } from 'hono';
import db, { t } from '@lib/db';
import { eq, desc, SQL, isNull, ilike, and, gt } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import payload from '@/lib/payload';
import z from 'zod';
import _ from 'lodash';

const LIMIT = 20;

const schema = z.object({
  query: z.string().optional(),
  status: z.string().or(z.null()).optional(),
  nextCursor: z.ulid().or(z.null()).optional(),
  limit: z.number().optional(),
});

export default async (c: Context) => {
  const accountId = c.get('accountId');

  if (!accountId) {
    throw new Error('Account ID not found.');
  }

  const orderItem = alias(t.orderItem, 'orderItem');

  const conditions: SQL[] = [
    eq(t.order.accountId, accountId),
    isNull(t.order.deletedAt),
    isNull(orderItem.deletedAt),
  ];

  const { query, status, nextCursor, limit = LIMIT } = await payload(c, schema);

  if (query) {
    conditions.push(ilike(t.order.id, `%${query}%`));
  }

  if (status) {
    conditions.push(eq(t.order.orderStatus, status));
  }

  if (nextCursor) {
    conditions.push(gt(t.order.id, nextCursor));
  }

  let result = await db
    .select()
    .from(t.order)
    .leftJoin(orderItem, eq(t.order.id, orderItem.orderId))
    .where(and(...conditions))
    .orderBy(desc(t.order.id))
    .limit(limit + 1);

  const hasMore = result.length > limit;

  // We have fetched x + 1 number of records.
  // But we only return the first x.
  // The extra record is just used to determine
  // whether there is more record to load.

  result = result.slice(0, limit);
  let lastId: null | string = null;

  if (result && result.length > 0) {
    lastId = _.last(result)!.order.id;
  }

  const orders = _.values(
    _.reduce(
      result,
      (acc, row) => {
        const orderId = row.order.id;

        if (!acc[orderId]) {
          acc[orderId] = {
            ...row.order,
            orderStatus: _.upperFirst(row.order.orderStatus),
            orderItems: [],
          };
        }

        if (row.orderItem) {
          acc[orderId].orderItems.push(row.orderItem);
        }

        return acc;
      },
      {} as Json,
    ),
  );

  return c.json({
    data: {
      orders,
      hasMore,
      nextCursor: hasMore ? lastId : null,
    },
  });
};
