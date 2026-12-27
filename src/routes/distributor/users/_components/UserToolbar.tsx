import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

import type { UserListQuery } from '../users.handler';

export const UserToolbar: FC<{ query: UserListQuery }> = ({ query }) => {
  return (
    <>
      <div class="flex flex-row flex-wrap items-center justify-end gap-2">
        {/* account-name search: child accounts only; empty = own-account
            list. Live `hx-get` against the table fragment, preserving the
            current sort; the form's own submit covers Enter. */}
        <form
          hx-get="/distributor/users"
          hx-target="#user-list"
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
