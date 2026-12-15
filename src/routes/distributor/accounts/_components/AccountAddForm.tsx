import { Icon } from '@components/Icon';
import { accountType } from '@lib/config/account.config';
import type { FC } from 'hono/jsx';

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

                            <label for="account-type" class="label">
                                Account Type
                            </label>
                            <select
                                id="account-type"
                                name="type"
                                class="select"
                                required
                            >
                                <option disabled selected value="">
                                    Select Account Type
                                </option>
                                {accountType.map((at, idx) =>
                                    Object.entries(at).map(([key, value]) => (
                                        <option
                                            key={`${idx}-${key}`}
                                            value={key}
                                        >
                                            {value}
                                        </option>
                                    )),
                                )}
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
