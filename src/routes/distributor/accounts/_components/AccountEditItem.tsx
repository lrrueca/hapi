import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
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
        // Close the drawer after a successful submit, in both variants.
        'hx-on::after:request': `if (event?.detail?.ctx?.response?.status < 400) document.getElementById(${JSON.stringify(drawerId)}).checked = false;`,
    };
    if (isDetails) {
        // Detail-page variant. htmx falls back to the source element itself as the
        // swap target when `hx-target` is unset, so the target must be set
        // explicitly.
        formProps['hx-target'] = `#account-details-${item.id}`;
        formProps['hx-swap'] = 'outerHTML';
    } else {
        // List variant: morph the refreshed list into #account-list rather than
        // replacing it. The edit drawer lives inside the list, so an outerHTML
        // swap would destroy the open drawer mid-close-transition and snap it
        // shut. Morphing merges the new rows into the existing DOM, preserving
        // the drawer element so its daisyUI slide-out transition can finish.
        formProps['hx-target'] = '#account-list';
        formProps['hx-swap'] = 'outerMorph';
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

                            {/* isActive is submitted as a checkbox field: when checked the
                                browser sends 'on', otherwise it is omitted entirely. The
                                PUT handler treats both as the boolean flag. */}
                            <label class="label mt-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="isActive"
                                    value="true"
                                    class="checkbox"
                                    checked={item.isActive}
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
