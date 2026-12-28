import { Context } from 'hono';
import db, { t } from '@lib/db';
import { eq, desc, SQL, isNull, ilike, and } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import payload from '@/lib/payload';
import z from 'zod';
import _ from 'lodash';

const LIMIT = 20;

const schema = z.object({
  query: z.string().optional(),
  status: z.string().or(z.null()).optional(),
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

  const { query, status } = await payload(c, schema);

  if (query) {
    conditions.push(ilike(t.order.id, `%${query}%`));
  }

  if (status) {
    conditions.push(eq(t.order.orderStatus, status));
  }

  const result = await db
    .select()
    .from(t.order)
    .leftJoin(orderItem, eq(t.order.id, orderItem.orderId))
    .where(and(...conditions))
    .orderBy(desc(t.order.id))
    .limit(LIMIT);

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
    },
  });
};
