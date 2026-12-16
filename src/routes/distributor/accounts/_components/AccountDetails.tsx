import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

/** Format a date value (Date or string) as a readable date string. */
const formatDate = (value: Date | string): string => {
    const date = typeof value === 'string' ? new Date(value) : value;
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

/**
 * Account details panel for the manage page.
 *
 * The wrapper carries a per-account id (`account-details-<accountId>`) so the
 * edit drawer's PUT can swap a freshly-rendered panel back into place.
 */
export const AccountDetails: FC<{ item: Account }> = ({ item }) => {
    return (
        <>
            <div
                id={`account-details-${item.id}`}
                class="bg-base-100 rounded px-2"
            >
                {/* account details */}
                <div class="flex flex-col gap-4 *:leading-6 *:text-gray-400 md:flex-row [&_.label]:w-full [&_.label]:border-t [&_.label]:border-gray-200 [&_.label]:text-xs [&_.label]:text-gray-500 md:[&_.label]:text-sm [&_.value]:font-semibold">
                    <div class="basis-1/2">
                        {/* daisyUI's .label sets white-space:nowrap, which would
                            keep the 26-char id from ever wrapping at 320px. */}
                        <div class="label flex-wrap border-none *:min-w-0 *:break-all">
                            <span>{`Id: ${item.id}`}</span>
                            <span
                                class="tooltip tooltip-top tooltip-start ml-2 flex min-h-11 min-w-11 shrink-0 items-center justify-center"
                                data-tip="Copy"
                            >
                                <Icon icon="ph:copy-simple" width="16" />
                            </span>
                        </div>
                        <div class="value">{item.name}</div>
                        <div class="value">{`${_.startCase(item.type)} \u00b7 ${item.isActive === true ? 'Active' : 'Idle'}`}</div>
                    </div>
                    <div class="basis-1/2 border-t border-gray-200 md:border-none">
                        <div class="label border-none">Address:</div>
                        <div class="value">{item.addressLine1 || '-'}</div>
                        <div class="value">{item.addressLine2 || '-'}</div>
                        <div class="label">Phone:</div>
                        <div class="value">{item.phone || '-'}</div>
                        <div class="label">ISR Code:</div>
                        <div class="value break-all">{item.isrCode || '-'}</div>
                        <div class="label">SAP Code:</div>
                        <div class="value break-all">{item.sapCode || '-'}</div>
                        <div class="label">Date Start:</div>
                        <div class="value">{formatDate(item.createdAt)}</div>
                        <div class="label">Updated At:</div>
                        <div class="value">{formatDate(item.updatedAt)}</div>
                    </div>
                </div>
                {/* actions */}
                <div class="flex gap-3 border-t border-gray-200 py-3 *:flex *:min-h-11 *:min-w-11 *:items-center *:justify-center">
                    {item.type === 'dealer' && (
                        <label
                            for="drawer-add-hapistore-form"
                            class="tooltip"
                            data-tip="Add Hapistore"
                        >
                            <Icon icon="ph:plus" />
                        </label>
                    )}
                    <label
                        for={`account-edit-form-${item.id}`}
                        class="tooltip"
                        data-tip="Edit"
                    >
                        <Icon icon="ph:note-pencil" />
                    </label>
                    {/* Deleting from the manage page: send `variant=details` so
                        the handler redirects back to the list rather than
                        swapping into a `#account-list` that this page does not
                        render. The swap target is set to the delete button
                        itself, which is harmless — the redirect replaces the
                        document. */}
                    <button
                        type="button"
                        hx-delete={`/distributor/accounts/${item.id}`}
                        hx-confirm={`Delete account "${item.name}"?`}
                        hx-vals={JSON.stringify({ variant: 'details' })}
                        hx-target="closest li"
                        hx-swap="outerHTML"
                        class="tooltip"
                        data-tip="Delete Account"
                    >
                        <Icon icon="ph:eraser" />
                    </button>
                </div>
            </div>
        </>
    );
};
