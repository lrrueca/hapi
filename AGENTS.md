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

### Permission gate — no commits without explicit instruction

**Committing and pushing are not default actions.** The agent must **never** run `git commit` or `git push` — nor stage changes with the intent of committing them — unless the user has explicitly instructed it to do so in the current request (for example, "commit this", "commit and push", or staging changes with the clear intent to commit). An instruction to implement, fix, verify, or improve a change is **not** permission to commit it.

- Until permission is given, leave all work **uncommitted** in the working tree for the user's review.
- Do not infer permission from prior sessions, from `AGENTS.md` procedures below, or from the fact that a change has been verified.
- When permission *is* given, follow the procedure below exactly.

### Procedure (only after explicit permission)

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

### Freezer deployment cycles stay within the distributor's scope

A freezer's whole deployment cycle circulates **only inside the branch of the distributor that owns it** (`freezer.distributor_id`). The cycle is: distributor → its own dealers / direct stores → their hapistores, and pullouts back to that same owning distributor (`deployment_item.designation_id` = the owning distributor, `status = 'received'`).

- **No cross-distributor movement.** A deployment must never move a freezer to an account outside the owning distributor's branch, and a pullout must return it to its owning distributor — never to another distributor. Records that violate this (e.g. a freezer designated to a distributor that does not own it) are data leaks, not valid history.
- **Ownership is part of the scope check.** Listing freezers for a distributor must filter on both the deployment designation *and* `freezer.distributor_id = <logged-in distributor>`; designation alone is not sufficient, because a deployment record can designate a freezer to the wrong distributor.

The same principle applies at the **dealer tier**, one level narrower: a dealer's scope is only the hapistores it directly manages (`parentId = <logged-in dealer>`), never sibling dealers under the same distributor. A dealer receives freezers from its distributor and deploys them only to its own hapistores; pullouts return from its own hapistores to the dealer (or onward to the distributor). A deployment that designates a freezer to another dealer's hapistore — even one under the same distributor — is out of scope. Dealer-tier queries must therefore filter on `parentId`, never on `distributorId`.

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

## UI

### Responsive Design

Hapi is a **mobile-first** application, primarily used in the field by account staff on handheld devices. The **smallest supported viewport is 320px** (iPhone SE, 320×568), and all layout decisions must hold up at that width before scaling upward.

**Implications for developers:**

- **Design mobile-first, enhance upward.** Write base styles for the 320px viewport, then layer `sm:` / `md:` / `lg:` breakpoints for larger screens. A layout that only works at desktop width is a bug.
- **Stack, don't squeeze.** Prefer `flex-col` → `md:flex-row` (or `grid-cols-1` → `md:grid-cols-N`) so content stacks vertically on narrow screens and only splits into columns once there is room. Avoid fixed two-column layouts that compress at 320px.
- **Drawers and modals go full-width on small screens.** Side drawers should use `w-full sm:w-80` (full width below `sm`, fixed width above) rather than a fixed width that overflows a 320px viewport. Modals should constrain their width with `max-w-[calc(100vw-2rem)]` so they never bleed past the screen edge.
- **Touch targets are 44×44px minimum.** Interactive elements (buttons, icon actions, list rows) must be at least 44×44px to meet mobile tap guidelines. Icon-only actions need explicit `min-w-[44px] min-h-[44px]` sizing, not just the icon's intrinsic size.
- **Avoid desktop-only interaction hints.** Instructions like "Hold Ctrl/Cmd to select multiple" are meaningless on touch devices. Prefer checkboxes, chips, or toggles that work with a single tap.
- **Beware horizontal overflow.** Fixed-width elements, long unbroken strings (IDs, addresses), and side-by-side controls are the usual culprits at 320px. Verify that no component forces a horizontal scroll on the narrowest target.

### Drawer Behavior

Drawers are a primary interaction surface across every tier (add/edit forms, detail panels, filter panels). They must **close gracefully** — the drawer should slide out with its daisyUI transition, never snap shut or vanish abruptly. An abrupt close reads as a bug or a crash, even when the underlying operation succeeded.

**Implications for developers:**

- **Never destroy an open drawer with a content swap.** daisyUI's drawer close is a CSS transition (`translate .3s ease-out`). If the drawer's DOM node is removed mid-transition — for example by an HTMX `outerHTML` / `innerHTML` swap that replaces an ancestor containing the drawer — the transition is cut short and the drawer snaps shut. This is the single most common cause of an ungraceful close.
- **Prefer morph swaps when a drawer lives inside the swap target.** If the drawer is rendered within the region being refreshed (e.g. an edit drawer inside a list that re-renders after a PUT), use htmx 4's `outerMorph` / `innerMorph` swap instead of `outerHTML` / `innerHTML`. Morphing merges the new content into the existing DOM and **preserves the drawer element**, allowing its slide-out transition to complete. Reserve `outerHTML` / `innerHTML` for cases where the drawer is a sibling of the swap target and will survive the swap untouched.
- **Close on success, not on every request.** Uncheck the drawer toggle only when the response indicates success (htmx 4: `event.detail.ctx.response.status < 400` via an `hx-on::after:request` handler). A failed submit should leave the drawer open so the user can correct their input.
- **Mind the event timing.** htmx fires `htmx:after:request` *before* the swap runs. Unchecking the toggle in that handler starts the slide-out, and a morph swap then preserves the element so the animation finishes. With a destructive swap the element is gone before the transition can play.
- **htmx 4 event spelling.** This app runs htmx 4.0.2, which renamed its events (`htmx:afterRequest` → `htmx:after:request`) and detail shape (`{ xhr, successful }` → `{ ctx }`). Bind drawer close handlers with the `hx-on::after:request` shorthand and read success from `event.detail.ctx.response.status`. The older `hx-on:after-request` / `event.detail.successful` spellings are dead and will silently never fire.

### Search / Filter Dialog Standard

Search/filter dialogs (e.g. `/distributor/users`, `/distributor/accounts`) share one standard, established by aligning the accounts dialog to the users dialog. **Apply it project-wide** — every new or reworked filter dialog (orders, products, freezers, bad-orders, dealer tiers, …) must follow this pattern instead of inventing local variants. When touching an existing dialog, bring it to this standard.

- **Shell**: icon-only trigger `btn btn-outline btn-compact … rounded-full` with a `Search and Filter` tooltip, opening a `modal modal-top` dialog via `onclick="<dialog-id>.showModal()"`. The `modal-box` is `rounded-b-box mx-auto flex w-[clamp(320px,100%,600px)] max-w-[calc(100vw-2rem)] flex-col gap-4`. Close control: `modal-action mt-0` → `form method="dialog"` → `btn btn-sm btn-ghost` with an `aria-label`.
- **Form & fieldsets**: `flex flex-col gap-4`. Each section is a `fieldset` (`fieldset bg-base-200 border-base-300 rounded-box w-full border p-4`; add `flex flex-col gap-4` for filter/sort sections) with a plain `fieldset-legend` — no `text-base` / `font-semibold` overrides on legends.
- **Search**: `label.input mx-auto w-full` with a magnifying-glass icon and a search input (`name="q"`, `autofocus`). Hint below: plain `text-xs`, no color override — e.g. `Search by Account Name` (accounts: `Search by Account Name, Address, or Phone`).
- **Filter groups** (checkboxes/radios): nested `fieldset.fieldset border-none p-0`; heading span is `label-text text-sm text-gray-500 font-semibold` (subsequent groups add `border-t border-gray-200 w-full` to the legend). Options are `label.label cursor-pointer gap-3 py-1 sm:w-[18ch]` with `checkbox-sm` / `radio-sm` (no `border-*` overrides) and option text `label-text text-base text-gray-500`. Checkbox groups apply only on **Apply**; radio groups submit immediately on change. Keep an explicit `All` option first, in both.
- **Sort**: one select only — `id="select-sort" name="sort" class="select select-bordered w-full"`, legend `Sort` (not `Sort By`). Each option encodes a composite `column:direction` value (Newest first / Oldest first / A–Z / Z–A, plus Role A–Z / Z–A where relevant). No separate column/direction selects.
- **Footer**: `mt-4 flex justify-end gap-2`. Reset is a `type="button"` `btn btn-outline btn-compact` (never `type="reset"` — that restores server-rendered defaults, not cleared state); it clears the search, resets type/status to `All`, leaves the sort untouched, then submits. Apply is `btn btn-neutral btn-compact`.

## Notes

- **Path aliases**: `@/` → `src/`, `@routes/` → `src/routes/`, `@components/` → `src/components/`, `@lib/` → `src/lib/`
- **`.scratch/`** is gitignored — scratch/work area, not app code. Any script or test file created for a task goes under **`.scratch/test/`** (e.g. `.scratch/test/accounts-manage-users.ts`), so the project root stays uncluttered; do not create ad-hoc scripts or test files at the repo root or in a top-level `tests/` folder.
- **`TODO.md`** is gitignored — do not create it in the repo
- No test suite or CI configured yet.
- No branch workflow — commits go directly to `main` unless told otherwise.
- `pnpm-workspace.yaml` exists but the repo uses `yarn.lock`; follow whichever lockfile is present.
