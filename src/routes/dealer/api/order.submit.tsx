import { Context } from 'hono';
import _ from 'lodash';
import payload from '@lib/payload';
import z from 'zod';
import db, { t } from '@lib/db';
import assert from 'assert';

const schema = z.object({
  items: z
    .array(
      z
        .object({
          id: z.ulid(),
          quantity: z.number().min(1),
          price: z.number(),
          variationId: z.ulid(),
        })
        .strict(),
    )
    .min(1),
});

export default async (c: Context) => {
  const accountId = c.get('accountId');

  if (!accountId) {
    throw new Error('Account ID not found.');
  }

  const data = await payload(c, schema);
  const { items } = data;

  const total = data.items.reduce(
    (acc, item) => acc + item.quantity * item.price,
    0,
  );

  const orderDetails = await db.transaction(async (txn) => {
    const [order] = await txn
      .insert(t.order)
      .values({
        accountId,
        orderDate: new Date(),
        orderStatus: 'pending',
        deduction: '0.00',
        discount: '0.00',
        charges: '0.00',
        total: total.toFixed(2),
        remarks: [],
        deliveryDate: null,
        dateDelivered: null,
      })
      .returning();

    assert.ok(order, 'Error: Failed creating order record.');

    const cartItems = _.map(items, (item) => {
      return {
        orderId: order.id,
        productId: item.id,
        variationId: item.variationId,
        quantity: item.quantity,
      };
    });

    const orderItems = await txn
      .insert(t.orderItem)
      .values(cartItems)
      .returning();

    assert.ok(
      cartItems.length === orderItems.length,
      'Error: Failed creating records for order item(s).',
    );

    return { ...order, orderItems };
  });

  return c.json({ data: orderDetails });
};
