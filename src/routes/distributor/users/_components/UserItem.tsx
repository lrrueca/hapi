import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { UserWithAccount } from '../users.handler';
import { UserEditItem } from './UserEditItem';

export const UserItem: FC<{ item: UserWithAccount }> = ({ item }) => {
  const { user, account } = item;

  return (
    <>
      <li class="item-row">
        <div class="item-body">
          <div>
            <div class="item-label item-label-id">{`Id: ${user.id}`}</div>
            <div class="item-value item-value-highlight">
              {`${user.firstName} ${user.middleName || ''} ${user.lastName}`.trim()}
            </div>
            <div class="item-label">Role:</div>
            <div class="item-value">{_.startCase(user.role)}</div>
            <div class="item-label">Status:</div>
            <div class="item-value">{user.isActive === true ? 'Active' : 'Idle'}</div>
            <div class="item-label">Account:</div>
            <div class="item-value">{account?.name}</div>
          </div>
          <div>
            <div class="item-label">Phone:</div>
            <div class="item-value">{user.phone}</div>
            <div class="item-label">Address:</div>
            <div class="item-value">{user.addressLine1}</div>
            <div class="item-value">{user.addressLine2}</div>
          </div>
        </div>
        <div class="item-actions">
          <span class="tooltip" data-tip="Edit">
            <label for={`user-edit-form-${user.id}`}>
              <Icon icon="ph:note-pencil" />
            </label>
          </span>
          <span class="tooltip" data-tip="Edit">
            <button
              type="button"
              aria-label="Delete"
              hx-delete={`/distributor/users/${user.id}`}
              hx-target="#user-list-wrap"
              hx-swap="outerHTML"
              hx-confirm="Delete this user? This cannot be undone."
            >
              <Icon icon="ph:eraser" />
            </button>
          </span>
        </div>
      </li>

      {/* account edit form drawer component */}
      <UserEditItem item={user} accountType={account.type} />
    </>
  );
};
