import { readFileSync } from 'fs';
import { resolve } from 'path';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { sql } from 'drizzle-orm';
import { freezer, freezerVariation } from '../db/schema/freezer';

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
    console.log('Seeding freezers...');

    // Read seed data from consolidated freezer.flat.json
    const seedPath = resolve(import.meta.dirname, 'freezer.flat.json');
    const raw = readFileSync(seedPath, 'utf-8');
    const data = JSON.parse(raw);

    const freezers = data.freezers as Array<{
        id: string;
        model: string;
        capacity: number;
        unit: string;
        brand: string;
        yearModel: number;
        barcode: string;
        distributorId: string;
        createdAt: string;
        updatedAt: string;
        deletedAt: string | null;
    }>;

    const variations = data.freezerVariations as Array<{
        id: string;
        brand: string;
        model: string;
        yearModel: number;
        capacity: number;
        unit: string;
        createdAt: string;
        updatedAt: string;
        deletedAt: string | null;
    }>;

    console.log(
        `Found ${freezers.length} freezers and ${variations.length} variations in seed data.`,
    );

    // Build spec-key → variation-ID map from the pre-computed variations
    const variationMap = new Map<string, string>();
    for (const v of variations) {
        const key = `${v.brand}|${v.model}|${v.capacity}|${v.unit}|${v.yearModel}`;
        variationMap.set(key, v.id);
    }

    // Truncate referencing tables first, then freezer tables.
    // cabcon_item and deployment_item have FKs to freezer, so they must be
    // truncated in the same statement (or before) to satisfy FK constraints.
    await db.execute(
        sql`TRUNCATE TABLE "cabcon_item", "deployment_item", "freezer", "freezer_variation"`,
    );
    console.log('Truncated freezer and freezer_variation tables.');

    // Insert variations first (freezer has FK to freezer_variation)
    const variationRows = variations.map((v) => ({
        id: v.id,
        brand: v.brand,
        model: v.model,
        yearModel: v.yearModel,
        capacity: v.capacity,
        unit: v.unit,
        createdAt: new Date(v.createdAt),
        updatedAt: new Date(v.updatedAt),
        deletedAt: v.deletedAt ? new Date(v.deletedAt) : null,
    }));
    await db.insert(freezerVariation).values(variationRows);
    console.log(`Inserted ${variationRows.length} freezer variations.`);

    // Map freezers to their variation IDs
    const freezerRows = freezers.map((f) => {
        const key = `${f.brand}|${f.model}|${f.capacity}|${f.unit}|${f.yearModel}`;
        return {
            id: f.id,
            variationId: variationMap.get(key)!,
            barcode: f.barcode,
            distributorId: f.distributorId,
            createdAt: new Date(f.createdAt),
            updatedAt: new Date(f.updatedAt),
            deletedAt: f.deletedAt ? new Date(f.deletedAt) : null,
        };
    });

    // Insert freezers
    await db.insert(freezer).values(freezerRows);
    console.log(`Inserted ${freezerRows.length} freezers.`);

    await pool.end();
    console.log('Done.');
}

seed().catch((err) => {
    console.error('Seed failed:', err);
    pool.end();
    process.exit(1);
});
