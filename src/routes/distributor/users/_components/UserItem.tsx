import type { FC } from 'hono/jsx';
import _ from 'lodash';

import type { UserWithAccount } from '../users.handler';

/**
 * One row of the users table. Edit / delete actions are out of scope for
 * this page (see `UserEditItem`, still unwired); the row is a direct
 * projection of the `user ← access ← account` query result.
 */
export const UserItem: FC<{ item: UserWithAccount }> = ({ item }) => {
  const { user, account } = item;

  return (
    <tr>
      <td class="value-highlight">
        {`${user.firstName} ${user.middleName || ''} ${user.lastName}`.trim()}
      </td>
      <td>{user.username}</td>
      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
      <td>{account?.name}</td>
      <td>{_.startCase(user.role)}</td>
    </tr>
  );
};
