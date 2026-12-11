import { Context } from 'hono';
import _ from 'lodash';
import mockProducts from '@lib/seed/products.json';

export default async (c: Context) => {
    const { limit } = await c.req.json();
    const products = _.take(mockProducts, limit ?? 4);

    return c.json({
        data: { products },
    });
};
