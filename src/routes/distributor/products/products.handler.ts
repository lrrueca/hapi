import { findProduct, getAllProducts } from '@lib/db/mock-products';

/**
 * List all products with their variations. Sourced from the mock seed data.
 */
export const getAllAsync = async (): Promise<Product[]> => {
    return getAllProducts();
};

/**
 * Fetch a single product, with its variations, by id.
 */
export const getProductData = async (id: string): Promise<Product> => {
    const product = findProduct(id);
    if (!product) throw new Error(`Product not found: ${id}`);
    return product;
};
