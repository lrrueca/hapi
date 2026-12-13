import { Context } from 'hono';
import _ from 'lodash';
import { getDefaultVariation, getAllProducts } from '@lib/db/mock-products';

export default async (c: Context) => {
    const { limit } = await c.req.json();

    /**
     * Catalog cards represent one buyable SKU, so flatten the product's
     * default variation onto each item. The Alpine catalog store renders
     * `product.imageUrl`, `product.price` and the size directly off the item.
     */
    const products = _.take(getAllProducts(), limit ?? 4).map((product) => {
        const variation = getDefaultVariation(product);

        return {
            ...product,
            variationId: variation?.id,
            weight: variation?.weight,
            weightUnit: variation?.weightUnit,
            imageUrl: variation?.imageUrl,
            price: variation?.price ?? 0,
        };
    });

    return c.json({
        data: { products },
    });
};
