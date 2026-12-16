import { readFileSync } from 'fs';
import { resolve } from 'path';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import { product, productVariation } from '../db/schema/product';

try {
    process.loadEnvFile();
} catch {
    // .env not present (e.g. CI); rely on already-exported env vars.
}

const DB_URL = process.env.DB_URL;
const DB_SSL = process.env.DB_SSL;

if (!DB_URL) {
    throw new Error('DB_URL is not set.');
}

const pool = new Pool({
    connectionString: DB_URL,
    ssl: DB_SSL === '1' ? { rejectUnauthorized: false } : undefined,
});

const db = drizzle(pool);

async function seed() {
    console.log('Seeding products...');

    // Read products seed data
    const productPath = resolve(import.meta.dirname, 'product.flat.json');
    const productRaw = readFileSync(productPath, 'utf-8');
    const productFlat = JSON.parse(productRaw) as {
        products: Array<{
            id: string;
            name: string;
            description: string | null;
            tags: string[];
            brand: string | null;
            currency: string;
            createdAt: string;
            updatedAt: string;
            deletedAt: string | null;
        }>;
        productVariations: Array<{
            id: string;
            productId: string;
            weight: number;
            weightUnit: string | null;
            packaging: string | null;
            badge: string | null;
            price: number;
            isAvailable: boolean;
            imageUrl: string | null;
            createdAt: string;
            updatedAt: string;
            deletedAt: string | null;
        }>;
    };
    const productData = productFlat.products;

    console.log(`Found ${productData.length} products.`);

    // Read product variations seed data
    const variationData = productFlat.productVariations;

    console.log(`Found ${variationData.length} product variations.`);

    // Truncate referencing tables first, then product tables.
    // order_item and bad_order_item have FKs to product/product_variation.
    await db.execute(
        sql`TRUNCATE TABLE "order_item", "bad_order_item", "product_variation", "product"`,
    );
    console.log('Truncated product_variation and product tables.');

    // Map product records
    const productRows = productData.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        tags: p.tags,
        brand: p.brand,
        currency: p.currency,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt),
        deletedAt: p.deletedAt ? new Date(p.deletedAt) : null,
    }));

    // Insert products first (parent)
    await db.insert(product).values(productRows);
    console.log(`Inserted ${productRows.length} products.`);

    // Map product_variation records
    const variationRows = variationData.map((v) => ({
        id: v.id,
        productId: v.productId,
        weight: v.weight.toString(), // numeric expects string
        weightUnit: v.weightUnit,
        packaging: v.packaging,
        badge: v.badge,
        price: v.price.toString(), // numeric expects string
        isAvailable: v.isAvailable,
        imageUrl: v.imageUrl,
        createdAt: new Date(v.createdAt),
        updatedAt: new Date(v.updatedAt),
        deletedAt: v.deletedAt ? new Date(v.deletedAt) : null,
    }));

    // Insert product_variation records (child)
    await db.insert(productVariation).values(variationRows);
    console.log(`Inserted ${variationRows.length} product variations.`);

    await pool.end();
    console.log('Done.');
}

seed().catch((err) => {
    console.error('Seed failed:', err);
    pool.end();
    process.exit(1);
});
