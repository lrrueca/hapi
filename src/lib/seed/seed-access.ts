import { readFileSync } from 'fs'
import { resolve } from 'path'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { sql } from 'drizzle-orm'
import { access } from '../db/schema/access'

try {
    process.loadEnvFile()
} catch {
    // .env not present (e.g. CI); rely on already-exported env vars.
}

const DB_URL = process.env.DB_URL
const DB_SSL = process.env.DB_SSL

if (!DB_URL) {
    throw new Error('DB_URL is not set.')
}

const pool = new Pool({
    connectionString: DB_URL,
    ssl: DB_SSL === '1' ? { rejectUnauthorized: false } : undefined
})

const db = drizzle(pool)

async function seed() {
    console.log('Seeding access...')

    // Read seed data
    const seedPath = resolve(import.meta.dirname, 'access.json')
    const raw = readFileSync(seedPath, 'utf-8')
    const records = JSON.parse(raw)

    const accessRows = records as Array<{
        id: string
        userId: string
        accountId: string
        createdAt: string
        updatedAt: string
        deletedAt: string | null
    }>

    console.log(`Found ${accessRows.length} records in seed data.`)

    // Truncate existing records (no CASCADE — safe since nothing references access yet)
    await db.execute(sql`TRUNCATE TABLE "access"`)
    console.log('Truncated access table.')

    // Map JSON fields to Drizzle insert shape
    const rows = accessRows.map((r) => ({
        id: r.id,
        userId: r.userId,
        accountId: r.accountId,
        createdAt: new Date(r.createdAt),
        updatedAt: new Date(r.updatedAt),
        deletedAt: r.deletedAt ? new Date(r.deletedAt) : null
    }))

    // Insert all records
    await db.insert(access).values(rows)
    console.log(`Inserted ${rows.length} access records.`)

    await pool.end()
    console.log('Done.')
}

seed().catch((err) => {
    console.error('Seed failed:', err)
    pool.end()
    process.exit(1)
})