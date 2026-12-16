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

    // This drawer renders once per list row, so every field id must be
    // namespaced by the account id. Without it the page carries one set of
    // `account-name` / `phone` / … ids per row, and each `<label for>` focuses
    // the FIRST match — clicking row 7's labels would edit row 1's inputs.
    //
    // The form field `name` attributes stay un-namespaced: they are what the
    // browser submits and what the handler's `field()` reads.
    const fieldId = (name: string) => `${name}-${item.id}`;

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

                            <label for={fieldId('account-name')} class="label">
                                Account Name
                            </label>
                            <input
                                id={fieldId('account-name')}
                                name="name"
                                type="text"
                                class="input"
                                placeholder="Name"
                                value={item.name}
                                maxlength={255}
                                required
                            />

                            <label for={fieldId('addressLine1')} class="label">
                                Address Line 1
                            </label>
                            <input
                                id={fieldId('addressLine1')}
                                name="addressLine1"
                                type="text"
                                class="input"
                                placeholder="Address Line 1"
                                value={item.addressLine1}
                                maxlength={255}
                                required
                            />

                            <label for={fieldId('addressLine2')} class="label">
                                Address Line 2
                            </label>
                            <input
                                id={fieldId('addressLine2')}
                                name="addressLine2"
                                type="text"
                                class="input"
                                placeholder="Town, City, Province, Region"
                                value={item.addressLine2}
                                maxlength={255}
                                required
                            />

                            <label for={fieldId('phone')} class="label">
                                Phone No.
                            </label>
                            <input
                                id={fieldId('phone')}
                                name="phone"
                                type="tel"
                                class="input"
                                placeholder="Phone no."
                                value={item.phone}
                                maxlength={32}
                                required
                            />

                            <label for={fieldId('sapCode')} class="label">
                                SAP Code
                            </label>
                            <input
                                id={fieldId('sapCode')}
                                name="sapCode"
                                type="text"
                                class="input"
                                placeholder="SAP Code"
                                value={item.sapCode ?? ''}
                                maxlength={26}
                            />

                            <label for={fieldId('isrCode')} class="label">
                                ISR Code
                            </label>
                            <input
                                id={fieldId('isrCode')}
                                name="isrCode"
                                type="text"
                                class="input"
                                placeholder="ISR Code"
                                value={item.isrCode ?? ''}
                                maxlength={26}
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
