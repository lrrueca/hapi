import { readFileSync } from 'fs'
import { resolve } from 'path'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { sql } from 'drizzle-orm'
import { order, orderItem, orderStatusEnum } from '../db/schema/order'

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
    console.log('Seeding orders...')

    // Read seed data
    const seedPath = resolve(import.meta.dirname, 'orders.flat.json')
    const raw = readFileSync(seedPath, 'utf-8')
    const data = JSON.parse(raw)

    const orders = data.orders as Array<{
        id: string
        accountId: string
        orderDate: string
        orderStatus: string
        deduction: string
        discount: string
        charges: string
        total: string
        remarks: string[]
        deliveryDate: string | null
        dateDelivered: string | null
        createdAt: string
        updatedAt: string
        deletedAt: string | null
    }>

    const orderItems = data.orderItems as Array<{
        id: string
        orderId: string
        productId: string
        variationId: string
        quantity: number
        createdAt: string
        updatedAt: string
        deletedAt: string | null
    }>

    console.log(`Found ${orders.length} orders in seed data.`)
    console.log(`Found ${orderItems.length} order items in seed data.`)

    // Truncate all referencing tables first, then order tables.
    // bad_order refs order; bad_order_item refs bad_order + product;
    // order_item refs order + product. All must be in the same TRUNCATE.
    await db.execute(sql`TRUNCATE TABLE "bad_order_item", "bad_order", "order_item", "order"`)
    console.log('Truncated order_item and order tables.')

    // Map order records
    const orderRows = orders.map((o) => ({
        id: o.id,
        accountId: o.accountId,
        orderDate: new Date(o.orderDate),
        orderStatus: o.orderStatus as (typeof orderStatusEnum.enumValues)[number],
        deduction: o.deduction,
        discount: o.discount,
        charges: o.charges,
        total: o.total,
        remarks: o.remarks,
        deliveryDate: o.deliveryDate ? new Date(o.deliveryDate) : null,
        dateDelivered: o.dateDelivered ? new Date(o.dateDelivered) : null,
        createdAt: new Date(o.createdAt),
        updatedAt: new Date(o.updatedAt),
        deletedAt: o.deletedAt ? new Date(o.deletedAt) : null
    }))

    // Insert orders first (parent)
    await db.insert(order).values(orderRows)
    console.log(`Inserted ${orderRows.length} orders.`)

    // Map order_item records
    const itemRows = orderItems.map((i) => ({
        id: i.id,
        orderId: i.orderId,
        productId: i.productId,
        variationId: i.variationId,
        quantity: i.quantity,
        createdAt: new Date(i.createdAt),
        updatedAt: new Date(i.updatedAt),
        deletedAt: i.deletedAt ? new Date(i.deletedAt) : null
    }))

    // Insert order_item records (child)
    await db.insert(orderItem).values(itemRows)
    console.log(`Inserted ${itemRows.length} order items.`)

    await pool.end()
    console.log('Done.')
}

seed().catch((err) => {
    console.error('Seed failed:', err)
    pool.end()
    process.exit(1)
})