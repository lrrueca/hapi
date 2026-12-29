import { Context } from 'hono';
import db, { t } from '@lib/db';
import { eq, isNull, and } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { OrderDetails } from '../pages';
import _ from 'lodash';

export default async (c: Context) => {
  const { orderId } = c.req.param();

  const orderItem = alias(t.orderItem, 'orderItem');
  const product = alias(t.product, 'product');
  const variation = alias(t.productVariation, 'variation');

  const conditions = [
    eq(t.order.id, orderId),
    isNull(t.order.deletedAt),
    isNull(orderItem.deletedAt),
    isNull(product.deletedAt),
    isNull(variation.deletedAt),
  ];

  const result = await db
    .select()
    .from(t.order)
    .leftJoin(orderItem, eq(orderItem.orderId, t.order.id))
    .leftJoin(product, eq(product.id, orderItem.productId))
    .leftJoin(variation, eq(variation.productId, product.id))
    .where(and(...conditions));

  const [order] = _.values(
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
          acc[orderId].orderItems.push({
            ...row.orderItem,
            subtotal:
              row.orderItem.quantity * (Number(row.variation?.price) ?? 0),
            product: {
              ...row.product,
              variation: row.variation,
            },
          });
        }

        return acc;
      },
      {} as Json,
    ),
  );

  return c.render(<OrderDetails order={order} />, {
    title: 'Dealer | Order Details',
  });
};
