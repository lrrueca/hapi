import type { FC } from 'hono/jsx';
import _ from 'lodash';

import { buildUserListQuery } from '../_helpers/query';
import type {
  UserListQuery,
  UserSortDir,
  UserSortKey,
  UserWithAccount,
} from '../users.handler';
import { UserItem } from './UserItem';

const SORT_HEADERS: { key: UserSortKey; label: string }[] = [
  { key: 'created_at', label: 'Created' },
  { key: 'account', label: 'Account' },
  { key: 'role', label: 'Role' },
];

/**
 * Users table for the distributor users page — a direct projection of
 * the `listUsers` query: sortable header cells preserve the search term
 * and toggle the direction, so the table always reflects the URL.
 *
 * The table cannot reflow at 320px like cards, so it sits in an
 * `overflow-x-auto` wrapper (the one accepted horizontal-scroll
 * exception); the first column is kept short so it stays usable with a
 * single thumb-swipe.
 */
export const UserList: FC<{
  items: UserWithAccount[];
  query: UserListQuery;
}> = ({ items, query }) => {
  const headerLink = (key: UserSortKey) => {
    const nextDir: UserSortDir =
      query.sort === key && query.dir === 'asc' ? 'desc' : 'asc';
    const next: UserListQuery = { ...query, sort: key, dir: nextDir };
    return `/distributor/users${buildUserListQuery(next)}`;
  };

  return (
    <div id="user-list" class="overflow-x-auto">
      <table class="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Username</th>
            {SORT_HEADERS.map(({ key, label }) => (
              <th>
                <a
                  href={headerLink(key)}
                  hx-get={headerLink(key)}
                  hx-target="#user-list"
                  hx-swap="outerHTML"
                  hx-push-url="true"
                >
                  {label}
                  {query.sort === key
                    ? query.dir === 'asc'
                      ? ' ↑'
                      : ' ↓'
                    : ''}
                </a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td colspan={5} class="text-center">
                No users found.
              </td>
            </tr>
          ) : (
            items.map((item) => <UserItem item={item} />)
          )}
        </tbody>
      </table>
    </div>
  );
};
