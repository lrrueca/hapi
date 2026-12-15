import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import { AccountEditItem } from './AccountEditItem';

/**
 * A single account row in the list.
 *
 * `query` carries the current filter / sort / page state so the edit drawer's
 * PUT request (and the refreshed list it swaps in) preserves the applied view.
 */
export const AccountItem: FC<{ item: Account; query?: string }> = ({
    item,
    query = '',
}) => {
    return (
        <>
            <li class="account-item">
                <div class="wrapper">
                    <div>
                        <div class="label label-id">
                            {`Id: ${item.id}`}
                            <span
                                class="tooltip tooltip-top tooltip-start ml-2"
                                data-tip="Copy"
                            >
                                <Icon icon="ph:copy-simple" width="16" />
                            </span>
                        </div>
                        <div class="value-highlight">{item.name}</div>
                        <div>{`${_.startCase(item.type)} \u00b7 ${item.isActive === true ? 'Active' : 'Idle'}`}</div>
                    </div>
                    <div>
                        <div class="label">Address:</div>
                        <div>{item.addressLine1 || '-'}</div>
                        <div>{item.addressLine2 || '-'}</div>
                        <div class="label">Phone:</div>
                        <div>{item.phone || '-'}</div>
                    </div>
                </div>
                <div class="actions flex gap-3 *:flex *:min-h-11 *:min-w-11 *:items-center *:justify-center">
                    <a
                        href={`/distributor/accounts/${item.id}/manage`}
                        class="tooltip tooltip-top tooltip-start"
                        data-tip="Manage"
                    >
                        <Icon icon="ph:stack" />
                    </a>
                    <a
                        href={`/distributor/deployments/destination-account/${item.id}`}
                        class="tooltip tooltip-top tooltip-start"
                        data-tip="Deploy"
                    >
                        <Icon icon="ph:truck" />
                    </a>
                    <label
                        for={`account-edit-form-${item.id}`}
                        class="tooltip tooltip-top tooltip-start cursor-pointer"
                        data-tip="Edit"
                    >
                        <Icon icon="ph:pencil-simple" />
                    </label>
                    <button
                        type="button"
                        hx-delete={`/distributor/accounts/${item.id}${query}`}
                        hx-confirm={`Delete account "${item.name}"?`}
                        hx-target="#account-list"
                        hx-swap="outerHTML"
                        class="tooltip tooltip-top tooltip-start"
                        data-tip="Delete"
                    >
                        <Icon icon="ph:trash" />
                    </button>
                </div>
            </li>

            {/* account edit form drawer component */}
            <AccountEditItem item={item} query={query} />
        </>
    );
};
