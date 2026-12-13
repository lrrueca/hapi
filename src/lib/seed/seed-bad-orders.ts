import { readFileSync } from 'fs'
import { resolve } from 'path'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { sql } from 'drizzle-orm'
import { badOrder, badOrderItem, badOrderStatusEnum } from '../db/schema/bad-order'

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
    console.log('Seeding bad orders...')

    // Read seed data
    const seedPath = resolve(import.meta.dirname, 'bad-orders.flat.json')
    const raw = readFileSync(seedPath, 'utf-8')
    const data = JSON.parse(raw)

    const badOrders = data.badOrders as Array<{
        id: string
        claimerId: string
        orderId: string
        status: string
        total: string
        remarks: string[]
        reviewedAt: string | null
        createdAt: string
        updatedAt: string
        deletedAt: string | null
    }>

    const badOrderItems = data.badOrderItems as Array<{
        id: string
        badOrderId: string
        productId: string
        variationId: string
        quantity: number
        reason: string | null
        createdAt: string
        updatedAt: string
        deletedAt: string | null
    }>

    console.log(`Found ${badOrders.length} bad orders in seed data.`)
    console.log(`Found ${badOrderItems.length} bad order items in seed data.`)

    // Truncate both tables in a single statement (required due to FK between them)
    await db.execute(sql`TRUNCATE TABLE "bad_order_item", "bad_order"`)
    console.log('Truncated bad_order_item and bad_order tables.')

    // Map bad_order records
    const orderRows = badOrders.map((bo) => ({
        id: bo.id,
        claimerId: bo.claimerId,
        orderId: bo.orderId,
        status: bo.status as (typeof badOrderStatusEnum.enumValues)[number],
        total: bo.total,
        remarks: bo.remarks,
        reviewedAt: bo.reviewedAt ? new Date(bo.reviewedAt) : null,
        createdAt: new Date(bo.createdAt),
        updatedAt: new Date(bo.updatedAt),
        deletedAt: bo.deletedAt ? new Date(bo.deletedAt) : null
    }))

    // Insert bad_orders first (parent)
    await db.insert(badOrder).values(orderRows)
    console.log(`Inserted ${orderRows.length} bad orders.`)

    // Map bad_order_item records
    const itemRows = badOrderItems.map((boi) => ({
        id: boi.id,
        badOrderId: boi.badOrderId,
        productId: boi.productId,
        variationId: boi.variationId,
        quantity: boi.quantity,
        reason: boi.reason,
        createdAt: new Date(boi.createdAt),
        updatedAt: new Date(boi.updatedAt),
        deletedAt: boi.deletedAt ? new Date(boi.deletedAt) : null
    }))

    // Insert bad_order_item records (child)
    await db.insert(badOrderItem).values(itemRows)
    console.log(`Inserted ${itemRows.length} bad order items.`)

    await pool.end()
    console.log('Done.')
}

seed().catch((err) => {
    console.error('Seed failed:', err)
    pool.end()
    process.exit(1)
})