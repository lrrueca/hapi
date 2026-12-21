import { Icon } from '@components/Icon';
import { userRole } from '@lib/config/user.config';
import type { FC } from 'hono/jsx';

import { PHONE_INPUT_PATTERN } from '../_helpers/query';
import { Field } from './AccountAddForm';

/**
 * Role options for a user of an account of `accountType`: only the tier's
 * own roles (`dealer-*` for a dealer, etc.).
 */
export const rolesForAccountType = (accountType: string) => {
    const tier = accountType === 'direct-store' ? 'direct-store' : accountType;
    return userRole
        .flatMap((entry) => Object.entries(entry))
        .filter(([value]) => value.startsWith(`${tier}-`));
};

/**
 * Add-user drawer for an account's manage page ("Users" tab).
 *
 * Wired to `POST /distributor/accounts/:id/users` via HTMX: the response is
 * the refreshed `#user-list` swapped in place. The handler creates the user
 * and its `access` link in one transaction. Validation errors render
 * per-field through `account-form.js`, the same handlers as the account
 * forms.
 */
export const AccountUserAddForm: FC<{ accountId: string; accountType: string }> = ({
    accountId,
    accountType,
}) => {
    const drawerId = `drawer-add-user-form-${accountId}`;
    const fieldId = (name: string) => `${name}-user-${accountId}`;

    return (
        <div class="drawer drawer-end">
            <input id={drawerId} type="checkbox" class="drawer-toggle" />
            <div class="drawer-side">
                <label for={drawerId} aria-label="close sidebar" class="drawer-overlay" />
                <div class="menu bg-base-200 relative min-h-full w-full p-4 sm:w-80">
                    <div class="absolute right-0 w-min">
                        <label
                            for={drawerId}
                            class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x" />
                        </label>
                    </div>

                    <form
                        method="post"
                        hx-post={`/distributor/accounts/${accountId}/users`}
                        hx-target="#user-list"
                        hx-swap="outerHTML"
                        {...{
                            'hx-on::before:swap': 'window.accountForm?.onBeforeSwap(event)',
                            'hx-on::after:request': `window.accountForm?.onAfterSubmitAdd(event, '${drawerId}')`,
                        }}
                        oninput="window.accountForm?.onFieldInput(event)"
                    >
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
                            <legend class="fieldset-legend">Add User</legend>

                            <Field id={fieldId('firstName')} name="firstName" label="First Name" placeholder="First Name" maxlength={255} autocomplete="given-name" required />
                            <Field id={fieldId('middleName')} name="middleName" label="Middle Name" placeholder="Middle Name" maxlength={255} autocomplete="additional-name" />
                            <Field id={fieldId('lastName')} name="lastName" label="Last Name" placeholder="Last Name" maxlength={255} autocomplete="family-name" required />
                            <Field id={fieldId('addressLine1')} name="addressLine1" label="Address Line 1" placeholder="Address Line 1" maxlength={255} minlength={5} autocomplete="street-address" required />
                            <Field id={fieldId('addressLine2')} name="addressLine2" label="Address Line 2" placeholder="Town, City, Province, Region" maxlength={255} minlength={5} autocomplete="address-line2" required />
                            <Field id={fieldId('phone')} name="phone" label="Phone" type="tel" placeholder="+63 9XX-XXX-XXXX" pattern={PHONE_INPUT_PATTERN} maxlength={32} autocomplete="tel" required />
                            <Field id={fieldId('username')} name="username" label="Username" placeholder="Username" maxlength={255} autocomplete="username" required />
                            <Field id={fieldId('password')} name="password" label="Password" type="password" placeholder="Password (min. 8 characters)" maxlength={255} autocomplete="new-password" minlength={8} required />

                            <Field id={fieldId('role')} name="role" label="Role" type="select" placeholder="" required>
                                <option value="" disabled selected>
                                    Select a role
                                </option>
                                {rolesForAccountType(accountType).map(([value, label]) => (
                                    <option value={value} key={value}>
                                        {label}
                                    </option>
                                ))}
                            </Field>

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
