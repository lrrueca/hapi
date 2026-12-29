import { Icon } from '@/components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

import { AccountUserEditItem } from './AccountUserEditItem';

const UserItem: FC<{
  accountId: string;
  accountType: string;
  item: User;
}> = ({ accountId, accountType, item }) => {
  return (
    <>
      <li class="item-row border border-gray-300 rounded px-[min(.5rem,1rem)] md:px-4">
        <div class="item-body">
          <div>
            <div class="item-label item-label-id">{`Id: ${item.id}`}</div>
            <div class="item-value item-value-highlight">
              {`${item.firstName} ${item.middleName || ''} ${item.lastName}`.trim() ||
                '-'}
            </div>
            <div class="item-label">Role:</div>
            <div class="item-value">{_.startCase(item.role)}</div>
            <div class="item-label">Status:</div>
            <div class="item-value">
              {item.isActive === true ? 'Active' : 'Idle'}
            </div>
          </div>
          <div>
            <div class="item-label">Phone:</div>
            <div class="item-value">{item.phone || '-'}</div>
            <div class="item-label">Address:</div>
            <div class="item-value">{item.addressLine1 || '-'}</div>
            <div class="item-value">{item.addressLine2 || '-'}</div>
          </div>
        </div>

        {/* action row */}
        <div class="item-actions">
          <label for={`account-user-edit-form-${item.id}`}
            class="tooltip tooltip-top tooltip-start"
            data-tip="Edit User Details"
          >
            <Icon icon="ph:note-pencil" />
          </label>
          <button
            hx-delete={`/distributor/accounts/${accountId}/users/${item.id}`}
            hx-target="#user-list"
            hx-swap="outerHTML"
            hx-confirm="Delete this user? This cannot be undone."
            class="tooltip tooltip-top tooltip-start"
            data-tip="Delete User"
          >
            <Icon icon="ph:eraser" />
          </button>
        </div>
      </li>
      <AccountUserEditItem
        accountId={accountId}
        accountType={accountType}
        item={item}
      />
    </>
  );
};

export const UserList: FC<{
  accountId: string;
  accountType: string;
  items: User[];
}> = ({ accountId, accountType, items }) => {
  return (
    <ul id="user-list" class="item-list">
      <li class="flex flex-row items-center">
        <span class="item-value">Users: {items.length}</span>
        <span
          class="tooltip tooltip-top tooltip-end ml-auto"
          data-tip="Add A User"
        >
          <label
            for={`drawer-add-user-form-${accountId}`}
            class="btn btn-neutral btn-compact"
          >
            <Icon icon="ph:user-plus" />
          </label>
        </span>
      </li>
      {items.length === 0 && (
        <li class="item-row-none">
          No users assigned to this account yet.
        </li>
      )}
      {items.map((item) => (
        <UserItem
          key={item.id}
          accountId={accountId}
          accountType={accountType}
          item={item}
        />
      ))}
    </ul>
  );
};
