import { readFileSync } from 'fs'
import { resolve } from 'path'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { sql } from 'drizzle-orm'
import { account, typeEnum } from '../db/schema/account'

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
    console.log('Seeding accounts...')

    // Read seed data
    const seedPath = resolve(import.meta.dirname, 'index.flat.json')
    const raw = readFileSync(seedPath, 'utf-8')
    const data = JSON.parse(raw)

    const accounts = data.accounts as Array<{
        id: string
        type: string
        isActive: boolean
        parentId: string | null
        name: string
        addressLine1: string
        addressLine2: string
        phone: string
        isrCode: string | null
        sapCode: string | null
        createdAt: string
        updatedAt: string
        deletedAt: string | null
        distributorId: string | null
    }>

    console.log(`Found ${accounts.length} accounts in seed data.`)

    // Truncate existing records. CASCADE is required: access, cabcon, cabcon_item,
    // order, bad_order, deployment, deployment_item and notification all hold FKs
    // to account. All of those tables are empty, so nothing is lost.
    await db.execute(sql`TRUNCATE TABLE "account" CASCADE`)
    console.log('Truncated account table.')

    // Map JSON fields to Drizzle insert shape
    const rows = accounts.map((a) => ({
        id: a.id,
        type: a.type as (typeof typeEnum.enumValues)[number],
        isActive: a.isActive,
        parentId: a.parentId,
        distributorId: a.distributorId,
        name: a.name,
        addressLine1: a.addressLine1,
        addressLine2: a.addressLine2,
        phone: a.phone,
        isrCode: a.isrCode,
        sapCode: a.sapCode,
        createdAt: new Date(a.createdAt),
        updatedAt: new Date(a.updatedAt),
        deletedAt: a.deletedAt ? new Date(a.deletedAt) : null
    }))

    // Insert all accounts
    await db.insert(account).values(rows)
    console.log(`Inserted ${rows.length} accounts.`)

    await pool.end()
    console.log('Done.')
}

seed().catch((err) => {
    console.error('Seed failed:', err)
    pool.end()
    process.exit(1)
})