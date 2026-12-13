import { Context } from 'hono';
import _ from 'lodash';
import { findProduct, getDefaultVariation } from '@lib/db/mock-products';

export default async (c: Context) => {
    let { items } = await c.req.json();

    /**
     * Cart entries are keyed by base product id. Resolve each to its product
     * plus the default variation, flattening the variation's price and photo
     * onto the item so the Alpine cart store can total it without knowing
     * about variations.
     */
    items = _.map(items, (item) => {
        const product = findProduct(item.id);
        if (!product) return null;

        const variation = getDefaultVariation(product);

        return {
            ...product,
            variationId: variation?.id,
            price: variation?.price ?? 0,
            imageUrl: variation?.imageUrl,
            quantity: item.quantity,
        };
    });

    items = _.compact(items);

    return c.json({
        data: { items },
    });
};
