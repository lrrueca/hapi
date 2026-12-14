# AGENTS.md

## Project: Hapi

- **Stack**: Hono (SSR) + Vite + HTMX + TypeScript
- **Styling**: Tailwind CSS v4 + daisyUI + Prettier plugin (auto-sorts classes)
- **Icons**: Phosphor Icons (`ph:`) via Iconify
- **Database**: Drizzle ORM over **PostgreSQL**, schemas in `src/lib/db/schema/`, seed data in `src/lib/seed/`
- **Current data source**: Mock data via `src/lib/seed/index.flat.json` (DB not yet connected)
- **Routing**: File-based under `src/routes/`, organized per account tier (e.g. `distributor/`, `dealer/`). Sub-pages use `_components/` folders.
- **Management UI pattern**: Each tier has a management section sharing the same structure: `entity.tsx` (page) + `entity.handler.ts` (logic) + `_components/` (UI). Currently under `distributor/`; dealer management will be at `/dealer/manage/**` using the same pattern. Front-end dealer routes (e.g. `/dealer/pages/`) are separate.
- **Linter/Formatter**: Prettier — 4 spaces, single quotes, semicolons, trailing commas

## Architecture: Vertical Slice

Hapi is organized around a **vertical slice architecture**. Rather than layering the codebase by technical concern (controllers, services, models) and cutting features across those layers, every feature is delivered as a self-contained **slice** that owns its full path end-to-end — from the route entry point, through its logic, down to its UI. This keeps each capability cohesive, independently understandable, and safe to modify without reasoning about the whole application.

### Slice anatomy

Each management slice lives under an account tier (`src/routes/<tier>/<feature>/`) and consists of three parts:

```
src/routes/<tier>/<feature>/
├── <feature>.tsx          # Route / presentation — Hono routes that render JSX
├── <feature>.handler.ts   # Logic — data access, queries, transformations
└── _components/           # UI — presentational components used by the slice
    └── index.tsx          # Barrel file re-exporting the slice's components
```

- **`<feature>.tsx`** — the slice's entry point. Defines the Hono router, declares its routes, and composes the UI. It delegates all data retrieval to the handler and focuses solely on rendering.
- **`<feature>.handler.ts`** — the slice's logic layer. Encapsulates data access and any tier-specific query logic. The handler is the only place a slice reaches for data; it may read from the database (`src/lib/db/`) or the seed data (`src/lib/seed/`) depending on the migration state of the slice.
- **`_components/`** — the slice's presentational components. Kept private to the slice and exposed through the `index.tsx` barrel. These are consumed by `<feature>.tsx`; they are not imported across slices.

### Composition

Slices are grouped by account tier and mounted under a tier router aggregate (e.g. `src/routes/distributor/distributor.tsx`, `src/routes/dealer/management/dealerManagement.tsx`). Each aggregate registers its slices' routers via `route(...)` and applies tier-level middleware and layout. The top-level app (`src/index.tsx`) mounts the tier aggregates under their respective URL prefixes and applies auth/account middleware to protected paths.

### Shared infrastructure

Cross-cutting concerns are isolated outside the slices and treated as a shared foundation:

- **`src/lib/`** — database access (`src/lib/db/`), Drizzle schemas (`src/lib/db/schema/`), seed data (`src/lib/seed/`), authentication and session context (`src/lib/auth.ts`, `src/lib/auth.middleware.ts`), and per-entity configuration (`src/lib/config/`).
- **`src/components/`** — truly global, application-wide components (layout, login, navigation) shared across tiers.

The boundary is intentional: **`src/components/` is shared; `_components/` is slice-private.** Reach for shared components only when a component genuinely spans multiple tiers or features; otherwise keep it inside the owning slice's `_components/`.

### Consequences for development

- **Keep the slice cohesive.** Changes to a feature should generally touch its `<feature>.tsx`, `<feature>.handler.ts`, and `_components/` together, not leak logic into unrelated slices or into shared libraries.
- **Do not couple slices.** Two slices should not import each other's `_components/` or handlers. If the same logic is needed in multiple tiers, it belongs in `src/lib/`, not in one slice importing another.
- **Tier parity, not shared logic.** Slices that look identical across tiers (e.g. distributor vs. dealer `accounts/`) are **not** shared modules — they are separate slices with tier-specific queries and permissions. Duplication at the slice boundary is acceptable and expected; premature cross-tier abstraction is not.
- **Data access flows through the handler.** Route files render; they do not query. Preserve this separation so the presentation layer stays thin and the logic layer stays testable and swappable (seed data today, PostgreSQL tomorrow).

## Git Commit Workflow

When the user stages changes (`git add .` or similar), commit **file by file, sequentially**:

1. **One commit per file** — do NOT batch multiple files into a single commit.
2. **Commit in a logical order** (e.g., parent/child dependency order, or as they appear).
3. **Unstage everything first** (`git restore --staged .`), then add and commit each file individually.

### Commit message format

```
<type>(<scope>): <short summary>

- Key change 1
- Key change 2
- Key change 3
```

- **Title line**: `type(scope): concise description`
  - Types: `feat`, `fix`, `refactor`, `chore`, `style`, `docs`
  - Scope: the affected module/route (e.g. `accounts`, `freezer`, `deployments`)
- **Body**: a bulleted list of the key changes or features in that file.
- Keep each bullet short and specific (what changed and why, if non-obvious).

### Example

```
feat(accounts): add Deploy action link to AccountItem

- Add "Deploy" link with truck icon pointing to destination-account deployments
- Group action links with spacing utility
- Fix self-closing Icon tag syntax
```

## Domain

**Account hierarchy** (multi-tier):

```
Distributor (top)
├── Dealer
│   └── Hapistore (account type under dealer)
└── Direct Store
```

**UI vs. logic**: The UI across tiers shares similar patterns (accounts, freezers, products, orders), but the **code logic and database queries differ per tier** — a component that looks identical for a distributor vs. a dealer may resolve to different queries, permissions, or data sets.

### Data scoping: `distributorId` vs. `parentId`

The `account` table carries two relationship columns that serve distinct purposes, and choosing the wrong one is a common source of data-leak bugs:

- **`distributorId`** — the **organizational root**. Every account in a distributor's branch (dealers, their hapistores, and direct stores) records the top-level distributor it belongs to, regardless of how deep in the tree it sits.
- **`parentId`** — the **direct parent**. Each account points to the single account it hangs under (a hapistore's parent is its dealer; a dealer's parent is the distributor).

Because a hapistore's `parentId` is its *dealer* while its `distributorId` is the *distributor*, the two columns answer different questions. The correct filter depends on **who is viewing**, not on the entity being listed:

| Viewer | Sees | Scope filter | Rationale |
|--------|------|--------------|-----------|
| **Distributor** | Its entire branch — dealers, hapistores, and direct stores | `distributorId = <session account>` | The distributor is the organizational root; everything beneath it belongs to it. |
| **Dealer** | Only the hapistores it directly manages | `parentId = <session account>` | The dealer is a *parent*; its hapistores are its *children*. It must not see sibling dealers' hapistores or other branches. |

**Implications for developers:**

- **Scope by viewer, not by entity.** A list query that is correct for a distributor (branch-wide, via `distributorId`) is wrong for a dealer (children-only, via `parentId`), and vice versa. Never reuse one tier's scope clause in another.
- **Each slice owns its own scope.** Per the vertical-slice rule below, the distributor and dealer `accounts/` slices are separate modules with tier-specific queries. The distributor slice filters on `distributorId`; the dealer slice filters on `parentId`. Duplication here is expected and correct — do not abstract the scope clause into a shared module prematurely.
- **Always exclude the viewer's own tier and soft-deleted rows.** Scope queries must additionally filter out accounts of the viewer's own type (e.g. a distributor should not list distributors) and rows where `deletedAt IS NOT NULL` (see Data Integrity).
- **A parent reference must be validated on write.** When creating a child account, verify that the submitted `parentId` belongs to the viewer's branch (the viewer itself, or an account within it) before inserting, so a forged or out-of-scope parent cannot be referenced.

The application manages the following entities across the account tiers:

- **Accounts** — the nodes in the hierarchy (distributor, dealer, direct store, hapistore)
- **Users** — people who log in and operate within an account
- **Freezers** — physical cold-storage units owned/assigned to accounts
- **Deployments** — moving a freezer from one account to another (e.g. distributor → dealer)
- **Products** — items catalogued and stocked
- **Orders** — transactions between accounts
- **Bad Orders** — flagged/defective orders

### Authentication & Account Context

Hapi is a **multi-tier, multi-account** application. A single user may be associated with multiple accounts across different tiers — for example, a distributor admin who also oversees a dealer account or a direct store. The `access` join table (`user_id` ↔ `account_id`) is the source of truth for user-to-account membership; the `user` table itself carries no account reference.

**Login flow:**

1. The user authenticates with a username and password.
2. Upon successful credential validation, the session is **not** immediately bound to a single account.
3. The user is presented with an **account-selection screen** listing every account they have access to (resolved via the `access` table).
4. Only after the user selects an account is the session context established for that specific account.

**Session context:**

Once an account is selected, all downstream operations — routes, database queries, and permission checks — operate within the scope of that account. Switching accounts requires an explicit account-switch flow or re-authentication (to be implemented).

**Implications for developers:**

- Never assume a one-to-one user-to-account mapping. Always resolve the active account from the session.
- Consult the `access` table to determine which accounts a user may operate within.
- Route guards and query filters must scope to the selected account, not the user alone.

## Data Integrity

- **No cascading deletes**: `CASCADE` on foreign keys or `DROP TABLE ... CASCADE` is **prohibited** across the application. The multi-tier account hierarchy (Distributor → Dealer → Hapistore/Direct Store) means a single cascading operation could silently destroy an entire branch of dependent data (users, freezers, deployments, orders). All destructive operations must be explicit and deliberate.
- **Soft deletes**: Records are never hard-deleted. Every table includes a `deleted_at` timestamp column (via `timestampMixin()`). Queries must filter on `deleted_at IS NULL` to exclude soft-deleted records. The application layer is responsible for enforcing this consistently.

## Notes

- **Path aliases**: `@/` → `src/`, `@routes/` → `src/routes/`, `@components/` → `src/components/`, `@lib/` → `src/lib/`
- **`.scratch/`** is gitignored — scratch/work area, not app code
- **`TODO.md`** is gitignored — do not create it in the repo
- No test suite or CI configured yet.
- No branch workflow — commits go directly to `main` unless told otherwise.
- `pnpm-workspace.yaml` exists but the repo uses `yarn.lock`; follow whichever lockfile is present.
