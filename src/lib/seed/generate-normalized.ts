/**
 * Mock data generator for the remaining normalized entities.
 *
 * Writes two seed files that mirror the Drizzle schemas in `src/lib/db/schema`:
 *
 *   - `freezer-variations.json` ← derived from the freezers in
 *     `index.flat.json`, one row per distinct (brand, model, capacity, unit)
 *     spec, matching the `freezer_variation_spec_unique` constraint.
 *   - `cabcon-items.json` ← reported freezer line items, one per
 *     (cabcon, reporting account) pairing, matching the `cabcon_item` table.
 *
 * Both files are written in the flat, DB-shaped form used by the other
 * seed fixtures (foreign keys, no embedded objects) so a future
 * `seed` script can insert them directly.
 *
 * Run with: npx tsx src/lib/seed/generate-normalized.ts
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isValid } from 'ulid';

const SEED_DIR = dirname(fileURLToPath(import.meta.url));
const read = <T>(name: string): T =>
    JSON.parse(readFileSync(join(SEED_DIR, name), 'utf8')) as T;

// ---------------------------------------------------------------------------
// Seeded RNG (mulberry32) so regeneration is byte-for-byte reproducible,
// matching the convention in generate-orders.ts.
// ---------------------------------------------------------------------------

const SEED = 0x40a71e;
let rngState = SEED;
function rand(): number {
    rngState |= 0;
    rngState = (rngState + 0x6d2b79f5) | 0;
    let t = Math.imul(rngState ^ (rngState >>> 15), 1 | rngState);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

// A fixed base timestamp keeps repeated runs deterministic apart from the
// monotonic counter, which is what actually guarantees id ordering.
const BASE_TS = Date.UTC(2026, 11, 1);

/**
 * Deterministic ULID: 10 chars of time from the supplied millisecond value,
 * then 16 chars of randomness drawn from the seeded RNG. Unlike the app's
 * runtime `ulid()` (which reads the wall clock), this makes repeated runs
 * byte-for-byte reproducible while still producing valid, sortable ids.
 */
const ULID_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function ulid(ms: number): string {
    let time = ms;
    let timePart = '';
    for (let i = 0; i < 10; i++) {
        timePart = ULID_ALPHABET[time % 32] + timePart;
        time = Math.floor(time / 32);
    }
    let randPart = Math.floor(rand() * 32 ** 16);
    let random = '';
    for (let i = 0; i < 16; i++) {
        random = ULID_ALPHABET[randPart % 32] + random;
        randPart = Math.floor(randPart / 32);
    }
    return timePart + random;
}

// ---------------------------------------------------------------------------
// Source shapes (flat, DB-shaped — mirrors the Drizzle tables)
// ---------------------------------------------------------------------------

type Freezer = {
    id: string;
    model: string;
    capacity: number;
    unit: string;
    brand: string;
    yearModel: number;
    barcode: string;
    distributorId: string;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
};

type Account = {
    id: string;
    type: string;
    isActive: boolean;
    parentId: string | null;
    distributorId: string | null;
    name: string;
    deletedAt: string | null;
};

type Cabcon = {
    id: string;
    codeMonth: string;
    status: boolean;
    startDate: string;
    endDate: string;
    authorId: string;
    deletedAt: string | null;
};

// ---------------------------------------------------------------------------
// Output shapes (mirrors the `freezerVariation` / `cabconItem` tables)
// ---------------------------------------------------------------------------

type FreezerVariation = {
    id: string;
    brand: string;
    model: string;
    /**
     * Year of the *earliest* unit sharing this spec. The table's unique
     * constraint is on (brand, model, capacity, unit) and deliberately
     * excludes `yearModel`, so a variation cannot represent a range of
     * model years — see the note at the bottom of this file.
     */
    yearModel: number;
    capacity: number;
    unit: string;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
};

type CabconItem = {
    id: string;
    cabconId: string;
    /** The dealer / hapistore that reported the freezer. */
    accountId: string;
    freezerId: string;
    status: 'manual-submit' | 'matched' | 'mismatch';
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
};

// ---------------------------------------------------------------------------
// Load sources
// ---------------------------------------------------------------------------

const indexFlat = read<{
    accounts: Account[];
    freezers: Freezer[];
}>('index.flat.json');
const cabcons = read<Cabcon[]>('cabcon.json');

const { accounts, freezers } = indexFlat;
const accountsById = new Map(accounts.map((a) => [a.id, a]));

// Only live records are referenced by seed data.
const liveFreezers = freezers.filter((f) => f.deletedAt === null);
const liveCabcons = cabcons.filter((c) => c.deletedAt === null);

/** Distributor accounts, keyed by id. */
const distributors = accounts.filter(
    (account) => account.type === 'distributor' && account.deletedAt === null,
);

/**
 * Every `cabcon.authorId` currently points at an id that exists in no other
 * seed file, so the FK dangles. Re-point each cabcon at a real distributor,
 * round-robin across the three, and record the fix so the source file can be
 * repaired too. Cabcons must stay attributed to a distributor for the
 * reporting-scope lookup below to resolve anything.
 */
const repairedAuthorIds = new Map<string, string>();
if (distributors.length > 0) {
    liveCabcons.forEach((cabcon, i) => {
        if (accountsById.has(cabcon.authorId)) return;
        const distributor = distributors[i % distributors.length];
        repairedAuthorIds.set(cabcon.id, distributor.id);
        cabcon.authorId = distributor.id;
    });
}

// ---------------------------------------------------------------------------
// 1. Freezer variations
// ---------------------------------------------------------------------------

const specKey = (f: Freezer) =>
    [f.brand, f.model, f.capacity, f.unit].join('|');

/**
 * Group the physical units by spec. The grouping key is exactly the
 * `freezer_variation_spec_unique` constraint, so the result is guaranteed
 * insertable.
 */
const bySpec = new Map<string, Freezer[]>();
for (const freezer of liveFreezers) {
    const key = specKey(freezer);
    const group = bySpec.get(key);
    if (group) group.push(freezer);
    else bySpec.set(key, [freezer]);
}

/** Oldest unit timestamp in the group, used as the variation's createdAt. */
const oldest = (group: Freezer[]): Date =>
    new Date(
        Math.min(...group.map((f) => Date.parse(f.createdAt) || BASE_TS)),
    );

const variations: FreezerVariation[] = [...bySpec.entries()]
    // Sort for a stable file order across runs.
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, group]) => {
        const [brand, model, capacity, unit] = specKey(group[0]).split('|');
        const createdAt = oldest(group);
        return {
            id: ulid(createdAt.getTime()),
            brand,
            model,
            // Earliest model year among units sharing this spec (see note below).
            yearModel: Math.min(...group.map((f) => f.yearModel)),
            capacity: Number(capacity),
            unit,
            createdAt: createdAt.toISOString(),
            updatedAt: createdAt.toISOString(),
            deletedAt: null,
        };
    });

// ---------------------------------------------------------------------------
// 2. Cabcon items
// ---------------------------------------------------------------------------

/**
 * Account types that report freezers under a distributor's code of the
 * month: the child accounts that physically hold the units.
 */
const REPORTING_TYPES = new Set(['dealer', 'hapistore', 'direct-store']);

/**
 * Reporting accounts are scoped to one distributor, so a cabcon authored by
 * a distributor only receives reports from accounts under that distributor.
 * Hapistores sit under a dealer, so resolve the whole subtree via
 * `distributorId` rather than the direct parent.
 */
const reportingAccountsByDistributor = new Map<string, Account[]>();
for (const account of accounts) {
    if (!REPORTING_TYPES.has(account.type)) continue;
    if (account.deletedAt !== undefined && account.deletedAt !== null) continue;
    const distributorId = account.distributorId ?? account.parentId;
    if (!distributorId) continue;
    const group = reportingAccountsByDistributor.get(distributorId);
    if (group) group.push(account);
    else reportingAccountsByDistributor.set(distributorId, [account]);
}

/**
 * Units that have never moved are the ones a reporting account still holds,
 * so they are the plausible subjects of a report.
 */
const deployedFreezerIds = new Set<string>();
try {
    const deployments = read<
        { deploymentItems: { freezerId?: string; freezer?: { id: string } }[] }[]
    >('deployments.json');
    for (const deployment of deployments) {
        for (const item of deployment.deploymentItems ?? []) {
            const id = item.freezerId ?? item.freezer?.id;
            if (id) deployedFreezerIds.add(id);
        }
    }
} catch {
    // deployments.json is optional here; undeployed units are still valid.
}

/** Status weights: most reports are submitted by hand, fewer reconcile. */
const ITEM_STATUS_WEIGHTS: [CabconItem['status'], number][] = [
    ['manual-submit', 0.7],
    ['matched', 0.2],
    ['mismatch', 0.1],
];

const pickStatus = (): CabconItem['status'] => {
    let r = rand();
    for (const [status, weight] of ITEM_STATUS_WEIGHTS) {
        if (r < weight) return status;
        r -= weight;
    }
    return 'manual-submit';
};

const addDays = (date: Date, days: number): Date =>
    new Date(date.getTime() + days * 86_400_000);

const cabconItems: CabconItem[] = [];
/** Guards the unique (cabcon_id, freezer_id) pairing across cabcons. */
const claimedFreezers = new Set<string>();

for (const cabcon of liveCabcons) {
    const reporting =
        reportingAccountsByDistributor.get(cabcon.authorId) ?? [];
    if (reporting.length === 0) continue;

    const startDate = new Date(cabcon.startDate);
    const endDate = new Date(cabcon.endDate);
    // Report anywhere inside the reporting window.
    const windowDays = Math.max(
        0,
        Math.round((endDate.getTime() - startDate.getTime()) / 86_400_000),
    );

    // Spread reports across the reporting accounts, 1–3 units each.
    for (const account of reporting) {
        const candidates = liveFreezers.filter(
            (freezer) =>
                freezer.distributorId === cabcon.authorId &&
                !claimedFreezers.has(freezer.id) &&
                // Prefer units that are still on hand.
                !deployedFreezerIds.has(freezer.id),
        );
        if (candidates.length === 0) continue;

        const count = Math.min(
            candidates.length,
            1 + Math.floor(rand() * 3),
        );
        const chosen = [...candidates]
            .sort(() => rand() - 0.5)
            .slice(0, count);

        for (const freezer of chosen) {
            const createdAt = addDays(
                startDate,
                Math.floor(rand() * (windowDays + 1)),
            );
            const status = pickStatus();
            cabconItems.push({
                id: ulid(createdAt.getTime()),
                cabconId: cabcon.id,
                accountId: account.id,
                freezerId: freezer.id,
                status,
                createdAt: createdAt.toISOString(),
                // Reconciled rows are touched after the report lands.
                updatedAt:
                    status === 'manual-submit'
                        ? createdAt.toISOString()
                        : addDays(
                              createdAt,
                              1 + Math.floor(rand() * 4),
                          ).toISOString(),
                deletedAt: null,
            });
            claimedFreezers.add(freezer.id);
        }
    }
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

const errors: string[] = [];

for (const variation of variations) {
    if (!isValid(variation.id)) errors.push(`invalid id ${variation.id}`);
    if (variation.id.length !== 26)
        errors.push(`${variation.id}: id is not 26 chars`);
    if (!Number.isFinite(variation.capacity))
        errors.push(`${variation.id}: non-finite capacity`);
}

const specSeen = new Set<string>();
for (const variation of variations) {
    const key = specKey(variation as unknown as Freezer);
    if (specSeen.has(key)) errors.push(`duplicate variation spec ${key}`);
    specSeen.add(key);
}

const variationIds = new Set(variations.map((v) => v.id));
const cabconIds = new Set(liveCabcons.map((c) => c.id));
const freezerIds = new Set(liveFreezers.map((f) => f.id));

for (const item of cabconItems) {
    if (!isValid(item.id)) errors.push(`invalid id ${item.id}`);
    if (item.id.length !== 26) errors.push(`${item.id}: id is not 26 chars`);
    if (!cabconIds.has(item.cabconId))
        errors.push(`${item.id}: unknown cabconId ${item.cabconId}`);
    if (!accountsById.has(item.accountId))
        errors.push(`${item.id}: unknown accountId ${item.accountId}`);
    if (!freezerIds.has(item.freezerId))
        errors.push(`${item.id}: unknown freezerId ${item.freezerId}`);
}

// Every cabcon author must resolve to a real account.
for (const cabcon of liveCabcons) {
    if (!accountsById.has(cabcon.authorId))
        errors.push(`cabcon ${cabcon.id}: authorId ${cabcon.authorId} unresolved`);
}

// A freezer must belong to at most one cabcon.
const freezerInCabcon = new Set<string>();
for (const item of cabconItems) {
    if (freezerInCabcon.has(item.freezerId))
        errors.push(`${item.id}: freezer reported twice`);
    freezerInCabcon.add(item.freezerId);
}

if (errors.length) {
    console.error('Validation failed:');
    for (const e of errors.slice(0, 20)) console.error(' -', e);
    process.exit(1);
}

// ---------------------------------------------------------------------------
// Write
// ---------------------------------------------------------------------------

const write = (name: string, data: unknown): void => {
    writeFileSync(join(SEED_DIR, name), JSON.stringify(data, null, 2) + '\n');
};

write('freezer-variations.json', variations);
write('cabcon-items.json', cabconItems);

// Repair the dangling `authorId` foreign keys in place so cabcon.json is
// joinable against accounts again.
if (repairedAuthorIds.size > 0) {
    write('cabcon.json', cabcons);
    console.log(
        `Re-pointed ${repairedAuthorIds.size} dangling cabcon authorId(s) to real distributors`,
    );
}

console.log(
    `Wrote ${variations.length} freezer variations to freezer-variations.json`,
);
console.log(`Wrote ${cabconItems.length} cabcon items to cabcon-items.json`);

const byStatus: Record<string, number> = {};
for (const item of cabconItems)
    byStatus[item.status] = (byStatus[item.status] ?? 0) + 1;
console.log('Cabcon item status breakdown:', byStatus);
console.log(
    `Cabcons covered: ${new Set(cabconItems.map((i) => i.cabconId)).size}/${liveCabcons.length}`,
);
console.log(
    `Freezers covered: ${new Set(cabconItems.map((i) => i.freezerId)).size}/${liveFreezers.length}`,
);

/**
 * NOTE — schema/model mismatch to resolve before migrating:
 *
 * `freezer_variation` puts `yearModel` on the variation but the unique
 * constraint is `on(t.brand, t.model, t.capacity, t.unit)` — `yearModel` is
 * excluded. The seed freezers span model years 2018–2026 within the same
 * spec, so a variation row cannot faithfully represent them: this file keeps
 * the earliest model year per spec and loses the rest.
 *
 * Either add `yearModel` to the unique constraint (making it part of the
 * spec), or move `yearModel` onto `freezer` as a per-unit attribute.
 */
