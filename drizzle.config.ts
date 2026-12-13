import { defineConfig } from 'drizzle-kit';

try {
    process.loadEnvFile();
} catch {
    // .env not present (e.g. CI); rely on already-exported env vars.
}

const DB_URL = process.env.DB_URL;

if (!DB_URL) {
    throw new Error(
        'DB_URL is not set.',
    );
}

export default defineConfig({
    dialect: 'postgresql',
    schema: './src/lib/db/schema/index.ts',
    out: './drizzle',
    dbCredentials: {
        url: DB_URL,
        ssl: process.env.DB_SSL === '1' ? { rejectUnauthorized: false } : undefined,
    },
    verbose: true,
    strict: true,
});
