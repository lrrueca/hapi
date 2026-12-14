import { readFileSync } from 'fs'
import { resolve } from 'path'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { sql } from 'drizzle-orm'
import { user, roleEnum } from '../db/schema/user'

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
    console.log('Seeding users...')

    // Read seed data
    const seedPath = resolve(import.meta.dirname, 'index.flat.json')
    const raw = readFileSync(seedPath, 'utf-8')
    const data = JSON.parse(raw)

    const users = data.users as Array<{
        id: string
        firstName: string
        middleName: string | null
        lastName: string
        addressLine1: string
        addressLine2: string
        phone: string
        role: string
        isActive: boolean
        username: string
        createdAt: string
        updatedAt: string
        deletedAt: string | null
        accountId: string
        password: string
    }>

    console.log(`Found ${users.length} users in seed data.`)

    // Truncate existing records — no CASCADE (prohibited).
    // "access" references "user" via FK, so it must be truncated in the
    // same statement or Postgres refuses (cannot truncate referenced table).
    await db.execute(sql`TRUNCATE TABLE "user", "access"`)
    console.log('Truncated user and access tables.')

    // Map JSON fields to Drizzle insert shape (excluding accountId — not a user column)
    const rows = users.map((u) => ({
        id: u.id,
        role: u.role as (typeof roleEnum.enumValues)[number],
        isActive: u.isActive,
        firstName: u.firstName,
        middleName: u.middleName,
        lastName: u.lastName,
        addressLine1: u.addressLine1,
        addressLine2: u.addressLine2,
        phone: u.phone,
        username: u.username,
        password: u.password,
        createdAt: new Date(u.createdAt),
        updatedAt: new Date(u.updatedAt),
        deletedAt: u.deletedAt ? new Date(u.deletedAt) : null
    }))

    // Insert all users
    await db.insert(user).values(rows)
    console.log(`Inserted ${rows.length} users.`)

    await pool.end()
    console.log('Done.')
}

seed().catch((err) => {
    console.error('Seed failed:', err)
    pool.end()
    process.exit(1)
})