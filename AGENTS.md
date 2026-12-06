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

## Notes

- **Path aliases**: `@/` → `src/`, `@routes/` → `src/routes/`, `@components/` → `src/components/`, `@lib/` → `src/lib/`
- **`.scratch/`** is gitignored — scratch/work area, not app code
- **`TODO.md`** is gitignored — do not create it in the repo
- No test suite or CI configured yet.
- No branch workflow — commits go directly to `main` unless told otherwise.
- `pnpm-workspace.yaml` exists but the repo uses `yarn.lock`; follow whichever lockfile is present.
