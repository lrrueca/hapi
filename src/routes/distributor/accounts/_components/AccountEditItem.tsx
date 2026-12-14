import { Icon } from '@components/Icon';
import type { Event, FC } from 'hono/jsx';
import _ from 'lodash';

/**
 * Edit drawer for a single account.
 *
 * Wired to `PUT /distributor/accounts/:id` via HTMX (`hx-put`): the form
 * submits the account id (hidden `id` field) and the active flag (hidden
 * `isActive` field, kept in sync by the checkbox). Type, parent, and
 * distributor are displayed but not editable — they are immutable through the
 * handler.
 *
 * Post-submit behaviour depends on `variant`:
 * - List (default): the response swaps the refreshed account list into
 *   `#account-list`. The current filter / sort / page state is carried through
 *   the request query string so the list keeps the applied view.
 * - `details` (manage page): the response is the refreshed account-details
 *   panel, swapped into `#account-details-<accountId>` so the update is visible
 *   immediately; the drawer is then closed. `variant` is submitted as a form
 *   field telling the handler which fragment to return.
 */
export const AccountEditItem: FC<{
    item: Account;
    query?: string;
    variant?: 'list' | 'details';
}> = ({ item, query = '', variant = 'list' }) => {
    const drawerId = `account-edit-form-${item.id}`;
    const isDetails = variant === 'details';

    const formProps: Record<string, string | undefined> = {
        method: 'put',
        'hx-put': `/distributor/accounts/${item.id}${query}`,
    };
    if (isDetails) {
        // Detail-page variant. htmx falls back to the source element itself as the
        // swap target when `hx-target` is unset, so the target must be set
        // explicitly.
        formProps['hx-target'] = `#account-details-${item.id}`;
        formProps['hx-swap'] = 'outerHTML';
        formProps['hx-on:htmx:after-request'] =
            `if (event.detail.successful) document.getElementById(${JSON.stringify(drawerId)}).checked = false;`;
    } else {
        // List variant: swap the refreshed list into #account-list.
        formProps['hx-target'] = '#account-list';
        formProps['hx-swap'] = 'outerHTML';
    }

    return (
        <div class="drawer drawer-end">
            <input id={drawerId} type="checkbox" class="drawer-toggle" />
            <div class="drawer-side">
                <label
                    for={drawerId}
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 flex min-h-full w-full flex-col gap-2 p-4 sm:w-80">
                    <label for={drawerId} class="ml-auto cursor-pointer">
                        <Icon icon="ph:x" />
                    </label>
                    <form {...formProps}>
                        <input type="hidden" name="id" value={item.id} />
                        {isDetails && (
                            <input
                                type="hidden"
                                name="variant"
                                value="details"
                            />
                        )}
                        <input
                            type="hidden"
                            name="isActive"
                            value={item.isActive ? 'true' : 'false'}
                        />
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                            <legend class="fieldset-legend text-gray-500">
                                Edit Account Details
                            </legend>

                            <label class="label">Account Type</label>
                            <select class="select" disabled>
                                <option selected>
                                    {_.startCase(item.type)}
                                </option>
                            </select>

                            <label for="account-name" class="label">
                                Account Name
                            </label>
                            <input
                                id="account-name"
                                name="name"
                                type="text"
                                class="input"
                                placeholder="Name"
                                value={item.name}
                                required
                            />

                            <label for="address-line-1" class="label">
                                Address Line 1
                            </label>
                            <input
                                id="address-line-1"
                                name="addressLine1"
                                type="text"
                                class="input"
                                placeholder="Address Line 1"
                                value={item.addressLine1}
                                required
                            />

                            <label for="address-line-2" class="label">
                                Address Line 2
                            </label>
                            <input
                                id="address-line-2"
                                name="addressLine2"
                                type="text"
                                class="input"
                                placeholder="Town, City, Province, Region"
                                value={item.addressLine2}
                                required
                            />

                            <label for="phone-no" class="label">
                                Phone No.
                            </label>
                            <input
                                id="phone-no"
                                name="phone"
                                type="tel"
                                class="input"
                                placeholder="Phone no."
                                value={item.phone}
                                required
                            />

                            <label for="sap-code" class="label">
                                SAP Code
                            </label>
                            <input
                                id="sap-code"
                                name="sapCode"
                                type="text"
                                class="input"
                                placeholder="SAP Code"
                                value={item.sapCode ?? ''}
                            />

                            <label for="isr-code" class="label">
                                ISR Code
                            </label>
                            <input
                                id="isr-code"
                                name="isrCode"
                                type="text"
                                class="input"
                                placeholder="ISR Code"
                                value={item.isrCode ?? ''}
                            />

                            <label class="label mt-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    class="checkbox"
                                    checked={item.isActive}
                                    onchange={(e: Event) => {
                                        const target =
                                            e.target as HTMLInputElement;
                                        const form = target.closest('form');
                                        const hidden = form?.querySelector(
                                            'input[name="isActive"]',
                                        ) as HTMLInputElement | null;
                                        if (hidden)
                                            hidden.value = target.checked
                                                ? 'true'
                                                : 'false';
                                    }}
                                />
                                <span class="label-text text-sm text-gray-500">
                                    Is Active
                                </span>
                            </label>

                            <button type="submit" class="btn btn-neutral mt-4">
                                Submit
                            </button>
                        </fieldset>
                    </form>
                </div>
            </div>
        </div>
    );
};
