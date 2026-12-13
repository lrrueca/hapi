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
