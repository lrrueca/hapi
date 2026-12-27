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
  // `hx-on::…` is not a valid Hono JSX attribute name, so the HTMX
  // props are assembled as a plain record and spread.
  const formProps: Record<string, string> = {
    'hx-get': '/distributor/users',
    'hx-target': '#user-list-wrap',
    'hx-swap': 'outerHTML',
    'hx-push-url': 'true',
    'hx-on::after:request':
      'if (event.detail.ctx.response.status < 400) top_drawer.close()',
  };

  return (
    <>
      <div class="flex flex-row gap-2 place-self-center justify-self-end">
        {/* search */}
        <button
          type="button"
          aria-label="Search and Filter"
          class="btn btn-outline btn-compact tooltip tooltip-top tooltip-end rounded-full"
          data-tip="Search and Filter"
          onclick="top_drawer.showModal()"
        >
          <Icon icon="ph:sliders-horizontal" />
        </button>

        {/* search modal */}
        <dialog id="top_drawer" class="modal modal-top">
          <div class="modal-box rounded-b-box mx-auto flex w-[clamp(320px,100%,600px)] max-w-none flex-col gap-4">
            <div class="modal-action mt-0">
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="Close"
                  class="btn btn-sm btn-ghost"
                >
                  <Icon icon="ph:x" />
                </button>
              </form>
            </div>

            <form {...formProps} class="flex flex-col gap-4">
              {/* search: by account name; empty = own-account list */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                <legend class="fieldset-legend">Search</legend>
                <label class="input mx-auto w-full">
                  <Icon icon="ph:magnifying-glass" />
                  <input
                    id="search-user"
                    type="search"
                    name="q"
                    value={query.q}
                    placeholder="Search by account name"
                    autofocus
                  />
                </label>
                <span class="text-xs">Search by account name</span>
              </fieldset>

              {/* sort: replaces the old role/Is Active filter; the
                  card list has no header row to sort by */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                <legend class="fieldset-legend">Sort</legend>
                <select
                  id="select-user-sort"
                  name="sort"
                  class="select select-bordered w-full"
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
              </fieldset>

              <div class="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  class="btn btn-ghost btn-compact"
                  onclick="top_drawer.close()"
                >
                  Cancel
                </button>
                <button type="submit" class="btn btn-neutral btn-compact">
                  Apply
                </button>
              </div>
            </form>
          </div>
        </dialog>

        {/* add user button */}
        <div class="dropdown dropdown-end">
          <button
            type="button"
            aria-label="New User"
            tabindex={0}
            class="btn btn-neutral btn-compact tooltip tooltip-top tooltip-end rounded-full"
            data-tip="New User"
          >
            <Icon icon="ph:user-plus" />
          </button>
          <ul
            tabindex={0}
            class="dropdown-content menu bg-base-100 rounded-box z-1 mt-2 w-[28ch] p-2 shadow-sm"
          >
            <li>
              <label for="drawer-add-user-form">
                Create User for this Account
              </label>
            </li>
            <li>
              <a href="/distributor/accounts">Create User for an Account</a>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
};
