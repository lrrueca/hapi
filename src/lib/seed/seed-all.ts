/**
 * Master seed script — truncates all tables once, then seeds in
 * dependency order (parents before children).
 *
 * Called automatically by `predev` before `yarn dev`, or manually
 * via `yarn db:seed:all`.
 *
 * Each individual seed script also truncates its own tables before
 * inserting, but those truncates become no-ops here since we already
 * cleared everything. The upfront truncate is needed because some
 * scripts (e.g. seed-freezers) can't TRUNCATE while FK-referencing
 * tables still hold rows from a previous seed.
 *
 * Seed order (parents before children):
 *   accounts → users → access → freezers → products →
 *   cabcon → deployments → orders → bad-orders → notifications
 */

import { execSync } from 'child_process';
import { resolve } from 'path';
import { Pool } from 'pg';

try {
    process.loadEnvFile();
} catch {
    // .env not present
}

const DB_URL = process.env.DB_URL;
const DB_SSL = process.env.DB_SSL;

if (!DB_URL) {
    throw new Error('DB_URL is not set.');
}

const SEED_DIR = resolve(import.meta.dirname);

const SCRIPTS = [
    'seed-accounts.ts',
    'seed-users.ts',
    'seed-access.ts',
    'seed-freezers.ts',
    'seed-products.ts',
    'seed-cabcon.ts',
    'seed-deployments.ts',
    'seed-orders.ts',
    'seed-bad-orders.ts',
    'seed-notifications.ts',
];

async function truncateAll() {
    const pool = new Pool({
        connectionString: DB_URL,
        ssl: DB_SSL === '1' ? { rejectUnauthorized: false } : undefined,
    });

    console.log('▶ Truncating all tables...');
    await pool.query(`
        TRUNCATE TABLE
            "bad_order_item", "bad_order",
            "order_item", "order",
            "deployment_item", "deployment",
            "cabcon_item", "cabcon",
            "freezer_variation", "freezer",
            "product_variation", "product",
            "notification",
            "access",
            "user",
            "account"
        CASCADE
    `);
    console.log('  All tables truncated.\n');
    await pool.end();
}

async function main() {
    console.log('=== Seeding database ===\n');

    await truncateAll();

    for (const script of SCRIPTS) {
        const path = resolve(SEED_DIR, script);
        console.log(`▶ ${script}`);
        try {
            execSync(`npx tsx "${path}"`, { stdio: 'inherit' });
        } catch {
            console.error(`\n✗ Seed failed at ${script}. Aborting.`);
            process.exit(1);
        }
    }

    console.log('\n=== All seeds complete ===');
}

main().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});