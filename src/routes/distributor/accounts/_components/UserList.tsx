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
        <li class="rounded border border-gray-400 p-4">
            <div class="flex flex-col gap-4 *:leading-8 *:text-balance md:flex-row [&_.label]:w-full [&_.label]:border-t [&_.label]:border-gray-200 [&_.label]:text-xs [&_.label]:text-gray-500 md:[&_.label]:text-sm [&_.value]:font-semibold [&_.value]:break-all [&_.value]:text-gray-400">
                <div class="basis-1/2">
                    <div class="label border-none">Id:</div>
                    <div class="value">{item.id}</div>
                    <div class="text-xl leading-8 font-semibold text-gray-500 lg:text-2xl">
                        {`${item.firstName} ${item.middleName || ''} ${item.lastName}`.trim() ||
                            '-'}
                    </div>
                    <div class="label">Role:</div>
                    <div class="value">{item.role}</div>
                    <div class="label">Status:</div>
                    <div class="value">
                        {item.isActive === true ? 'Active' : 'Idle'}
                    </div>
                </div>
                <div class="basis-1/2">
                    <div class="label border-none">Address:</div>
                    <div class="value">{item.addressLine1 || '-'}</div>
                    <div class="value">{item.addressLine2 || '-'}</div>
                    <div class="label">Phone:</div>
                    <div class="value">{item.phone || '-'}</div>
                </div>
            </div>

            {/* action row */}
            <div class="flex min-h-14 flex-wrap items-center gap-2 border-t border-gray-200 pt-3">
                <label
                    for={`account-user-edit-form-${item.id}`}
                    class="btn btn-outline min-h-11 border-gray-500 text-gray-500"
                >
                    Edit
                </label>
                <button
                    class="btn btn-outline min-h-11 border-error text-error"
                    hx-delete={`/distributor/accounts/${accountId}/users/${item.id}`}
                    hx-target="#user-list"
                    hx-swap="outerHTML"
                    hx-confirm="Delete this user? This cannot be undone."
                >
                    Delete
                </button>
                <AccountUserEditItem
                    accountId={accountId}
                    accountType={accountType}
                    item={item}
                />
            </div>
        </li>
    );
};

export const UserList: FC<{ accountId: string; accountType: string; items: User[] }> = ({
    accountId,
    accountType,
    items,
}) => {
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
                        class="btn btn-neutral min-h-11 min-w-11"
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
