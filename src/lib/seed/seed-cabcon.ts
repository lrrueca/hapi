import { readFileSync } from 'fs'
import { resolve } from 'path'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { sql } from 'drizzle-orm'
import { cabcon, cabconItem, cabconItemStatusEnum } from '../db/schema/cabcon'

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
    console.log('Seeding cabcon...')

    // Read cabcon seed data
    const cabconPath = resolve(import.meta.dirname, 'cabcon.json')
    const cabconRaw = readFileSync(cabconPath, 'utf-8')
    const cabconData = JSON.parse(cabconRaw) as Array<{
        id: string
        codeMonth: string
        status: boolean
        startDate: string
        endDate: string
        authorId: string
        createdAt: string
        updatedAt: string
        deletedAt: string | null
    }>

    console.log(`Found ${cabconData.length} cabcon records.`)

    // Read cabcon-items seed data
    const itemsPath = resolve(import.meta.dirname, 'cabcon-items.json')
    const itemsRaw = readFileSync(itemsPath, 'utf-8')
    const itemsData = JSON.parse(itemsRaw) as Array<{
        id: string
        cabconId: string
        accountId: string
        freezerId: string
        status: string
        createdAt: string
        updatedAt: string
        deletedAt: string | null
    }>

    console.log(`Found ${itemsData.length} cabcon_item records.`)

    // Truncate referencing tables first, then cabcon tables.
    // cabcon_item has FKs to cabcon, account, and freezer.
    await db.execute(sql`TRUNCATE TABLE "cabcon_item", "cabcon"`)
    console.log('Truncated cabcon_item and cabcon tables.')

    // Map cabcon records
    // cabcon.json has createdAt/updatedAt in "Apr-20-2026, Mon" format — need custom parser
    const monthMap: Record<string, number> = {
        Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
        Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11
    }

    function parseCustomDate(str: string): Date {
        // Try ISO format first
        const iso = new Date(str)
        if (!isNaN(iso.getTime())) return iso

        // Parse "Apr-20-2026, Mon" format
        const match = str.match(/^(\w{3})-(\d{1,2})-(\d{4})/)
        if (match) {
            const [, monthStr, dayStr, yearStr] = match
            const month = monthMap[monthStr]
            const day = parseInt(dayStr, 10)
            const year = parseInt(yearStr, 10)
            return new Date(year, month, day)
        }

        throw new Error(`Unable to parse date: ${str}`)
    }

    const cabconRows = cabconData.map((c) => ({
        id: c.id,
        codeMonth: c.codeMonth,
        status: c.status,
        startDate: parseCustomDate(c.startDate),
        endDate: parseCustomDate(c.endDate),
        authorId: c.authorId,
        createdAt: parseCustomDate(c.createdAt),
        updatedAt: parseCustomDate(c.updatedAt),
        deletedAt: c.deletedAt ? parseCustomDate(c.deletedAt) : null
    }))

    // Insert cabcon first (parent)
    await db.insert(cabcon).values(cabconRows)
    console.log(`Inserted ${cabconRows.length} cabcon records.`)

    // Map cabcon_item records
    const itemRows = itemsData.map((i) => ({
        id: i.id,
        cabconId: i.cabconId,
        accountId: i.accountId,
        freezerId: i.freezerId,
        status: i.status as (typeof cabconItemStatusEnum.enumValues)[number],
        createdAt: new Date(i.createdAt),
        updatedAt: new Date(i.updatedAt),
        deletedAt: i.deletedAt ? new Date(i.deletedAt) : null
    }))

    // Insert cabcon_item records (child)
    await db.insert(cabconItem).values(itemRows)
    console.log(`Inserted ${itemRows.length} cabcon_item records.`)

    await pool.end()
    console.log('Done.')
}

seed().catch((err) => {
    console.error('Seed failed:', err)
    pool.end()
    process.exit(1)
})