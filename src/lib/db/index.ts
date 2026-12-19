import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';

import * as schema from './schema';
import * as relations from './relations';

const DB_URL = process.env.DB_URL;
const DB_SSL = process.env.DB_SSL;

if (!DB_URL) {
    throw new Error('DB_URL is not set.');
}

const pool = new Pool({
    connectionString: DB_URL,
    ssl: DB_SSL === '1' ? { rejectUnauthorized: false } : undefined,
});

const db = drizzle(pool, {
    schema: {
        ...schema,
        ...relations,
    },
});

const authenticate = async () => {
    try {
        await db.execute('SELECT 1');
        console.log('Database connection established.');
    } catch (e: any) {
        console.log(`Error connecting to database: ${e.message}`);
        console.log(e.stack);
    }
};

authenticate();

export const t = schema;

export default db;
