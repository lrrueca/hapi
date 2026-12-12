import { Context } from 'hono';
import _ from 'lodash';
import mockProducts from '@lib/seed/products.json';

export default async (c: Context) => {
    let { items } = await c.req.json();

    items = _.map(items, (item) => {
        const product = _.find(
            mockProducts,
            (product) => product.id === item.id,
        );

        return product ? { ...product, quantity: item.quantity } : null;
    });

    items = _.compact(items);

    return c.json({
        data: { items },
    });
};
