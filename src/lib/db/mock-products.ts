import productsSeed from '@lib/seed/product.flat.json' with { type: 'json' };

/**
 * Shared mock-product accessors. The catalog lives in `product.flat.json`
 * with two top-level keys — `products` (base products) and
 * `productVariations` (sellable variations) — mirroring the `product` /
 * `product_variation` schema split. These helpers join the two into the
 * `Product` shape declared in `src/global.d.ts`.
 *
 * Each tier keeps its own handler module for tier-specific queries; this module
 * only provides the shared base+variation join.
 */

// SAFETY: JSON seed data shape matches Product type (validated by seed scripts)
const products = productsSeed.products as unknown as Product[];
// SAFETY: JSON seed data shape matches ProductVariation type (validated by seed scripts)
const variations =
    productsSeed.productVariations as unknown as ProductVariation[];

/** Attach a product's variations, producing the `Product` interface shape. */
const withVariations = (product: Product): Product => ({
    ...product,
    variations: variations.filter((v) => v.productId === product.id),
});

/** Every non-deleted base product, each with its variations attached. */
export const getAllProducts = (): Product[] =>
    products.filter((p) => !p.deletedAt).map(withVariations);

/**
 * Resolve a product by id, with its variations attached.
 * Returns `undefined` for unknown or soft-deleted ids.
 */
export const findProduct = (id: string): Product | undefined => {
    const product = products.find((p) => p.id === id && !p.deletedAt);
    return product ? withVariations(product) : undefined;
};

/**
 * The variation a cart entry or order line prices against: the first available
 * one, falling back to the product's first variation.
 */
export const getDefaultVariation = (
    product: Product,
): ProductVariation | undefined =>
    product.variations.find((v) => v.isAvailable) ?? product.variations[0];
