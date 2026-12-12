import productsSeed from '@lib/seed/products.json' with { type: 'json' };

const products = productsSeed as unknown as Product[];

/**
 * List all products. Sourced from the products seed data.
 */
export const getAllAsync = async (): Promise<Product[]> => {
    return products.filter((p) => !p.deletedAt);
};

/**
 * Fetch a single product by id.
 */
export const getProductData = async (id: string): Promise<Product> => {
    const product = products.find((p) => p.id === id);
    if (!product) throw new Error(`Product not found: ${id}`);
    return product;
};
