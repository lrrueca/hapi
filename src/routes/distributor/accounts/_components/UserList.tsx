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
      <li class="user-item rounded border border-gray-400 p-4">
        <div class="flex flex-col gap-4 md:flex-row">
          <div class="basis-1/2">
            <div class="list-label list-label-id border-none">{`Id: ${item.id}`}</div>
            <div class="text-xl leading-8 font-semibold text-gray-500">
              {`${item.firstName} ${item.middleName || ''} ${item.lastName}`.trim() ||
                '-'}
            </div>
            <div class="list-label">Role:</div>
            <div class="value">{_.startCase(item.role)}</div>
            <div class="list-label">Status:</div>
            <div class="value">
              {item.isActive === true ? 'Active' : 'Idle'}
            </div>
          </div>
          <div class="basis-1/2">
            <div class="list-label md:border-none">Phone:</div>
            <div class="value">{item.phone || '-'}</div>
            <div class="list-label">Address:</div>
            <div class="value">{item.addressLine1 || '-'}</div>
            <div class="value">{item.addressLine2 || '-'}</div>
          </div>
        </div>

        {/* action row */}
        <div class="flex min-h-14 flex-wrap items-center gap-2 border-t border-gray-200 pt-3">
          <label
            for={`account-user-edit-form-${item.id}`}
            class="btn btn-outline btn-compact border-gray-500 text-gray-500"
          >
            Edit
          </label>
          <button
            class="btn btn-outline btn-compact border-error text-error"
            hx-delete={`/distributor/accounts/${accountId}/users/${item.id}`}
            hx-target="#user-list"
            hx-swap="outerHTML"
            hx-confirm="Delete this user? This cannot be undone."
          >
            Delete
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
    <ul id="user-list" class="grid grid-cols-1 gap-4">
      <li class="flex flex-row items-center">
        <span>Users: {items.length}</span>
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
        <li class="text-base-content/60 rounded border border-dashed border-gray-300 p-4 text-sm">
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
