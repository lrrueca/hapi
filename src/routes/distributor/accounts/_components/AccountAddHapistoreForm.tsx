import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

/**
 * Add-hapistore drawer for a dealer account.
 *
 * Wired to `POST /distributor/accounts/:parentId/hapistore` via HTMX: the form
 * submits the new hapistore fields, and the response swaps the refreshed
 * account list into `#account-list`. The drawer is a checkbox toggle, so the
 * submit button also flips the toggle off to close the drawer after a
 * successful submit.
 *
 * The account type is forced to "hapistore" and `parentId` is set to the
 * dealer's id — this form is only rendered when the account is a dealer.
 */
export const AccountAddHapistoreForm: FC<{ parentId: string }> = ({
    parentId,
}) => {
    return (
        <div class="drawer drawer-end">
            <input
                id="drawer-add-hapistore-form"
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for="drawer-add-hapistore-form"
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 relative min-h-full w-full p-4 sm:w-80">
                    <div class="absolute right-0 w-min">
                        <label
                            for="drawer-add-hapistore-form"
                            class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x" />
                        </label>
                    </div>

                    <form
                        method="post"
                        hx-post={`/distributor/accounts/${parentId}/hapistore`}
                        hx-target="#account-list"
                        hx-swap="outerHTML"
                        {...{
                            'hx-on::after:request': `if (event?.detail?.ctx?.response?.status < 400) document.getElementById('drawer-add-hapistore-form').checked = false;`,
                        }}
                    >
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
                            <legend class="fieldset-legend">
                                Add Hapistore
                            </legend>

                            <label for="hapistore-name" class="label">
                                Account Name
                            </label>
                            <input
                                id="hapistore-name"
                                name="name"
                                type="text"
                                class="input"
                                placeholder="Name"
                                maxlength={255}
                                required
                            />

                            <label for="hapistore-address-1" class="label">
                                Address Line 1
                            </label>
                            <input
                                id="hapistore-address-1"
                                name="addressLine1"
                                type="text"
                                class="input"
                                placeholder="Address Line 1"
                                maxlength={255}
                                required
                            />

                            <label for="hapistore-address-2" class="label">
                                Address Line 2
                            </label>
                            <input
                                id="hapistore-address-2"
                                name="addressLine2"
                                type="text"
                                class="input"
                                placeholder="Town, City, Province, Region"
                                maxlength={255}
                                required
                            />

                            <label for="hapistore-phone" class="label">
                                Phone No.
                            </label>
                            <input
                                id="hapistore-phone"
                                name="phone"
                                type="tel"
                                class="input"
                                placeholder="Phone no."
                                maxlength={32}
                                required
                            />

                            <label for="hapistore-sap-code" class="label">
                                SAP Code
                            </label>
                            <input
                                id="hapistore-sap-code"
                                name="sapCode"
                                type="text"
                                class="input"
                                placeholder="SAP Code"
                                maxlength={26}
                            />

                            <label for="hapistore-isr-code" class="label">
                                ISR Code
                            </label>
                            <input
                                id="hapistore-isr-code"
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
