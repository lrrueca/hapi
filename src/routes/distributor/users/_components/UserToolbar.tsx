import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

import type { UserListQuery } from '../users.handler';

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: 'created_at:desc', label: 'Newest first' },
  { value: 'created_at:asc', label: 'Oldest first' },
  { value: 'account:asc', label: 'Account A–Z' },
  { value: 'account:desc', label: 'Account Z–A' },
  { value: 'role:asc', label: 'Role A–Z' },
  { value: 'role:desc', label: 'Role Z–A' },
];

export const UserToolbar: FC<{ query: UserListQuery }> = ({ query }) => {
  return (
    <>
      <div class="flex flex-row flex-wrap items-center justify-end gap-2">
        {/* sort: cards have no header row, so the order is chosen here.
            Each option encodes `sort:dir` and the request refreshes the
            toolbar + card list together, preserving the search term. */}
        <form>
          <input type="hidden" name="q" value={query.q} />
          <select
            name="sort"
            aria-label="Sort users"
            class="select select-bordered min-h-[44px]"
            hx-get="/distributor/users"
            hx-target="#users-content"
            hx-swap="outerHTML"
            hx-push-url="true"
            hx-trigger="change"
          >
            {SORT_OPTIONS.map((option) => (
              <option
                value={option.value}
                selected={option.value === `${query.sort}:${query.dir}`}
              >
                {option.label}
              </option>
            ))}
          </select>
        </form>

        {/* account-name search: child accounts only; empty = own-account
            list. Live `hx-get` against the toolbar + card list, preserving
            the current sort; the form's own submit covers Enter. */}
        <form
          hx-get="/distributor/users"
          hx-target="#users-content"
          hx-swap="outerHTML"
          hx-push-url="true"
          hx-trigger="input delay:400ms, submit"
          class="flex"
        >
          <input type="hidden" name="sort" value={query.sort} />
          <input type="hidden" name="dir" value={query.dir} />
          <label class="input input-bordered flex items-center gap-2">
            <Icon icon="ph:magnifying-glass" />
            <input
              type="search"
              name="q"
              value={query.q}
              placeholder="Search by account name"
              aria-label="Search by account name"
            />
          </label>
        </form>

        {/* add user button */}
        <div
          class="dropdown dropdown-end tooltip tooltip-top tooltip-end"
          data-tip="New User"
        >
          <div tabindex={0} role="button">
            <span class="btn btn-neutral btn-compact rounded-full">
              <Icon icon="ph:user-plus" />
            </span>
          </div>
          <ul
            tabindex={0}
            class="dropdown-content menu bg-base-100 rounded-box z-1 mt-2 w-[28ch] p-2 shadow-sm"
          >
            <li>
              <label for="drawer-add-user-form">
                Add User for this Account
              </label>
            </li>
            <li>
              <a href="/distributor/accounts">Add User for an Account</a>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
};
