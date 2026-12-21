import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

import { PHONE_INPUT_PATTERN, PHONE_INPUT_TITLE } from '../_helpers/query';
import { Field } from './AccountAddForm';

/**
 * Add-hapistore drawer for a dealer account.
 *
 * Wired to `POST /distributor/accounts/:parentId/hapistore` via HTMX: the form
 * submits the new hapistore fields, and the response swaps the refreshed
 * manage page into `#account-page`. The drawer is a checkbox toggle, so the
 * submit button flips the toggle off on success via `accountForm`.
 *
 * Validation errors render per-field through `account-form.js` (the same
 * handlers as the account add/edit forms). The account type is forced to
 * "hapistore" and `parentId` is set to the dealer's id — this form is only
 * rendered when the account is a dealer.
 */
export const AccountAddHapistoreForm: FC<{ parentId: string }> = ({
    parentId,
}) => {
    return (
        <div class="drawer drawer-end">
            <input
                id={`drawer-add-hapistore-form-${parentId}`}
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for={`drawer-add-hapistore-form-${parentId}`}
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 relative min-h-full w-full p-4 sm:w-80">
                    <div class="absolute right-0 w-min">
                        <label
                            for={`drawer-add-hapistore-form-${parentId}`}
                            class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x" />
                        </label>
                    </div>

                    <form
                        method="post"
                        hx-post={`/distributor/accounts/${parentId}/hapistore`}
                        hx-target="#account-page"
                        hx-swap="outerHTML"
                        {...{
                            'hx-on::before:swap': 'window.accountForm?.onBeforeSwap(event)',
                            'hx-on::after:request': `window.accountForm?.onAfterSubmitAdd(event, 'drawer-add-hapistore-form-${parentId}')`,
                        }}
                        oninput="window.accountForm?.onFieldInput(event)"
                    >
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
                            <legend class="fieldset-legend">
                                Add Hapistore
                            </legend>

                            <Field
                                id={`hapistore-name-${parentId}`}
                                name="name"
                                label="Account Name"
                                placeholder="Name"
                                maxlength={255}
                                autocomplete="organization"
                                required
                            />
                            <Field
                                id={`hapistore-address-1-${parentId}`}
                                name="addressLine1"
                                label="Address Line 1"
                                placeholder="Address Line 1"
                                maxlength={255}
                                minlength={5}
                                autocomplete="street-address"
                                required
                            />
                            <Field
                                id={`hapistore-address-2-${parentId}`}
                                name="addressLine2"
                                label="Address Line 2"
                                placeholder="Town, City, Province, Region"
                                maxlength={255}
                                autocomplete="address-line2"
                                required
                            />
                            <Field
                                id={`hapistore-phone-${parentId}`}
                                name="phone"
                                label="Phone No."
                                type="tel"
                                placeholder="+63 9XX-XXX-XXXX"
                                pattern={PHONE_INPUT_PATTERN}
                                title={PHONE_INPUT_TITLE}
                                maxlength={32}
                                autocomplete="tel"
                                required
                            />
                            <Field
                                id={`hapistore-sap-code-${parentId}`}
                                name="sapCode"
                                label="SAP Code"
                                placeholder="SAP Code"
                                maxlength={26}
                                autocomplete="off"
                            />
                            <Field
                                id={`hapistore-isr-code-${parentId}`}
                                name="isrCode"
                                label="ISR Code"
                                placeholder="ISR Code"
                                maxlength={26}
                                autocomplete="off"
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
