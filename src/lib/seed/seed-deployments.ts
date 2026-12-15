import { readFileSync } from 'fs'
import { resolve } from 'path'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { sql } from 'drizzle-orm'
import { deployment, deploymentItem, deploymentStatusEnum, deploymentTypeEnum } from '../db/schema/deployment'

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
    console.log('Seeding deployments...')

    // Read seed data
    const seedPath = resolve(import.meta.dirname, 'deployments.json')
    const raw = readFileSync(seedPath, 'utf-8')
    const data = JSON.parse(raw) as Array<{
        id: string
        originId: string
        destinationId: string
        destinationAddressLine1: string
        destinationAddressLine2: string
        deploymentDate: string
        status: string
        deploymentType: string
        createdAt: string
        updatedAt: string
        deletedAt: string | null
        deploymentItems: Array<{
            id: string
            freezer: { id: string }
            received: boolean
            receivedAt: string | null
        }>
    }>

    console.log(`Found ${data.length} deployments in seed data.`)

    // Count total items
    const totalItems = data.reduce((sum, d) => sum + d.deploymentItems.length, 0)
    console.log(`Found ${totalItems} deployment items in seed data.`)

    // Truncate referencing tables first, then deployment tables.
    // deployment_item has FKs to deployment, account, and freezer.
    await db.execute(sql`TRUNCATE TABLE "deployment_item", "deployment"`)
    console.log('Truncated deployment_item and deployment tables.')

    // Map deployment records
    const deploymentRows = data.map((d) => ({
        id: d.id,
        originId: d.originId,
        deploymentType: d.deploymentType as (typeof deploymentTypeEnum.enumValues)[number],
        status: d.status as (typeof deploymentStatusEnum.enumValues)[number],
        destinationId: d.destinationId,
        destinationAddressLine1: d.destinationAddressLine1,
        destinationAddressLine2: d.destinationAddressLine2,
        deploymentDate: new Date(d.deploymentDate),
        createdAt: new Date(d.createdAt),
        updatedAt: new Date(d.updatedAt),
        deletedAt: d.deletedAt ? new Date(d.deletedAt) : null
    }))

    // Insert deployments first (parent)
    await db.insert(deployment).values(deploymentRows)
    console.log(`Inserted ${deploymentRows.length} deployments.`)

    // Map deployment_item records
    // Note: JSON doesn't have status or designationId fields
    // - status: inherit from parent deployment
    // - designationId: use destinationId from parent deployment
    const itemRows: Array<{
        id: string
        deploymentId: string
        designationId: string
        freezerId: string
        status: (typeof deploymentStatusEnum.enumValues)[number]
        received: boolean
        receivedAt: Date | null
        createdAt: Date
        updatedAt: Date
        deletedAt: Date | null
    }> = []

    for (const d of data) {
        for (const item of d.deploymentItems) {
            itemRows.push({
                id: item.id,
                deploymentId: d.id,
                designationId: d.destinationId, // Use destination as designation
                freezerId: item.freezer.id,
                status: d.status as (typeof deploymentStatusEnum.enumValues)[number], // Inherit parent status
                received: item.received,
                receivedAt: item.receivedAt ? new Date(item.receivedAt) : null,
                createdAt: new Date(d.createdAt), // Use parent's createdAt
                updatedAt: new Date(d.updatedAt), // Use parent's updatedAt
                deletedAt: d.deletedAt ? new Date(d.deletedAt) : null
            })
        }
    }

    // Insert deployment_item records (child)
    await db.insert(deploymentItem).values(itemRows)
    console.log(`Inserted ${itemRows.length} deployment items.`)

    await pool.end()
    console.log('Done.')
}

seed().catch((err) => {
    console.error('Seed failed:', err)
    pool.end()
    process.exit(1)
})