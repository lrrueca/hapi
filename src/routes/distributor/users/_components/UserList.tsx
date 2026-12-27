import type { FC } from 'hono/jsx';

import type { UserWithAccount } from '../users.handler';
import { UserItem } from './UserItem';

/**
 * Card list of users on the distributor users page, in the order the
 * `listUsers` query returned them. Sorting is controlled from the
 * toolbar's sort select (cards have no header row to sort by).
 */
export const UserList: FC<{ items: UserWithAccount[] }> = ({ items }) => {
  return (
    <ul id="user-list" class="user-list">
      {items.length === 0 ? (
        <li class="text-center">No users found.</li>
      ) : (
        items.map((item) => <UserItem item={item} />)
      )}
    </ul>
  );
};
