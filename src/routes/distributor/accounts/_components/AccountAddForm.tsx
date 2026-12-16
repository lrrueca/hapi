import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

/**
 * Account types a distributor may create from this form, as `[value, label]`.
 *
 * Kept in step with `CREATABLE_ACCOUNT_TYPES` in the handler: `distributor` is
 * omitted (it would be a privilege escalation), and `hapistore` is omitted
 * because a hapistore's parent is a dealer, so it is created from a dealer's
 * manage page rather than here.
 */
const CREATABLE_TYPES: [string, string][] = [
    ['dealer', 'Dealer'],
    ['direct-store', 'Direct Store'],
];

/**
 * Add-account drawer.
 *
 * Wired to `POST /distributor/accounts` via HTMX: the form submits the new
 * account fields, and the response swaps the refreshed account list into
 * `#account-list`. The drawer is a checkbox toggle, so the submit button also
 * flips the toggle off to close the drawer after a successful submit.
 *
 * The backend automatically sets `distributorId` to the logged-in distributor
 * and `parentId` to the distributor itself — no parent selection in the form.
 */
export const AccountAddForm: FC = () => {
    return (
        <div class="drawer drawer-end">
            <input
                id="drawer-add-account-form"
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for="drawer-add-account-form"
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 relative min-h-full w-full p-4 sm:w-80">
                    <div class="absolute right-0 w-min">
                        <label
                            for="drawer-add-account-form"
                            class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x" />
                        </label>
                    </div>

                    <form
                        method="post"
                        hx-post="/distributor/accounts"
                        hx-target="#account-list"
                        hx-swap="outerHTML"
                        {...{
                            'hx-on::after:request': `if (event?.detail?.ctx?.response?.status < 400) document.getElementById('drawer-add-account-form').checked = false;`,
                        }}
                    >
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
                            <legend class="fieldset-legend">Add Account</legend>

                            <label for="add-account-type" class="label">
                                Account Type
                            </label>
                            <select
                                id="add-account-type"
                                name="type"
                                class="select"
                                required
                            >
                                <option disabled selected value="">
                                    Select Account Type
                                </option>
                                {/* Only the distributor's child tiers are
                                    creatable here. `distributor` is omitted so
                                    the form cannot offer it, and the handler
                                    rejects it server-side regardless. `hapistore`
                                    is excluded too: its parent is a dealer, so
                                    it is created from a dealer's manage page. */}
                                {CREATABLE_TYPES.map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>

                            <label for="add-account-name" class="label">
                                Account Name
                            </label>
                            <input
                                id="add-account-name"
                                name="name"
                                type="text"
                                class="input"
                                placeholder="Name"
                                maxlength={255}
                                required
                            />

                            <label for="add-addressLine1" class="label">
                                Address Line 1
                            </label>
                            <input
                                id="add-addressLine1"
                                name="addressLine1"
                                type="text"
                                class="input"
                                placeholder="Address Line 1"
                                maxlength={255}
                                required
                            />

                            <label for="add-addressLine2" class="label">
                                Address Line 2
                            </label>
                            <input
                                id="add-addressLine2"
                                name="addressLine2"
                                type="text"
                                class="input"
                                placeholder="Town, City, Province, Region"
                                maxlength={255}
                                required
                            />

                            <label for="add-phone" class="label">
                                Phone No.
                            </label>
                            <input
                                id="add-phone"
                                name="phone"
                                type="tel"
                                class="input"
                                placeholder="Phone no."
                                maxlength={32}
                                required
                            />

                            <label for="add-sapCode" class="label">
                                SAP Code
                            </label>
                            <input
                                id="add-sapCode"
                                name="sapCode"
                                type="text"
                                class="input"
                                placeholder="SAP Code"
                                maxlength={26}
                            />

                            <label for="add-isrCode" class="label">
                                ISR Code
                            </label>
                            <input
                                id="add-isrCode"
                                name="isrCode"
                                type="text"
                                class="input"
                                placeholder="ISR Code"
                                maxlength={26}
                            />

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
