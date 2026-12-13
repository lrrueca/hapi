import { readFileSync } from 'fs'
import { resolve } from 'path'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { sql } from 'drizzle-orm'
import { notification, notificationStatusEnum } from '../db/schema/notification'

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
    console.log('Seeding notifications...')

    // Read seed data
    const seedPath = resolve(import.meta.dirname, 'notifications.json')
    const raw = readFileSync(seedPath, 'utf-8')
    const data = JSON.parse(raw) as Array<{
        id: string
        senderId: string
        receiverId: string
        status: string
        message: string
        link: string
        readAt: string | null
        createdAt: string
        updatedAt: string
        deletedAt: string | null
    }>

    console.log(`Found ${data.length} notifications in seed data.`)

    // Truncate the table
    await db.execute(sql`TRUNCATE TABLE "notification"`)
    console.log('Truncated notification table.')

    // Map notification records
    const rows = data.map((n) => ({
        id: n.id,
        senderId: n.senderId,
        receiverId: n.receiverId,
        status: n.status as (typeof notificationStatusEnum.enumValues)[number],
        message: n.message,
        link: n.link,
        readAt: n.readAt ? new Date(n.readAt) : null,
        createdAt: new Date(n.createdAt),
        updatedAt: new Date(n.updatedAt),
        deletedAt: n.deletedAt ? new Date(n.deletedAt) : null
    }))

    // Insert notifications
    await db.insert(notification).values(rows)
    console.log(`Inserted ${rows.length} notifications.`)

    await pool.end()
    console.log('Done.')
}

seed().catch((err) => {
    console.error('Seed failed:', err)
    pool.end()
    process.exit(1)
})