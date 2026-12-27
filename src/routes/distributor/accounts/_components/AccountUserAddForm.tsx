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
 * and its `access` link in one transaction. No password is collected here:
 * the backend assigns the default password (bcrypt-hashed, from the
 * `DEFAULT_USER_PASSWORD` env variable) and the user changes it after first
 * login. Validation errors render
 * per-field through `account-form.js`, the same handlers as the account
 * forms.
 */
export const AccountUserAddForm: FC<{
  accountId: string;
  accountType: string;
}> = ({ accountId, accountType }) => {
  const drawerId = `drawer-add-user-form-${accountId}`;
  const fieldId = (name: string) => `${name}-user-${accountId}`;

  return (
    <div class="drawer drawer-end">
      <input id={drawerId} type="checkbox" class="drawer-toggle" />
      <div class="drawer-side">
        <label
          for={drawerId}
          aria-label="close sidebar"
          class="drawer-overlay"
        />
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
              // Behavior lives in `public/account-form.js`; these attributes
              // only name the entry point and pass the drawer's toggle id,
              // since htmx compiles an `hx-on` body with `new Function()` and
              // resolves identifiers against the global scope.
              'hx-on::before:swap': 'accountForm.onBeforeSwap(event)',
              'hx-on::after:request': `accountForm.onAfterSubmitAdd(event, '${drawerId}')`,
              // Single colon: binds to the native DOM `input` event directly
              // (double-colon `hx-on::input` would mean the htmx event
              // `htmx:input`, which does not exist). The event bubbles, so a
              // listener on the form catches edits to every child input.
              'hx-on:input': 'accountForm.onFieldInput(event)',
            }}
          >
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
              <legend class="fieldset-legend">Add User</legend>

              <Field
                id={fieldId('firstName')}
                name="firstName"
                label="First Name"
                placeholder="First Name"
                maxlength={255}
                autocomplete="given-name"
                required
              />
              <Field
                id={fieldId('middleName')}
                name="middleName"
                label="Middle Name"
                placeholder="Middle Name"
                maxlength={255}
                autocomplete="additional-name"
              />
              <Field
                id={fieldId('lastName')}
                name="lastName"
                label="Last Name"
                placeholder="Last Name"
                maxlength={255}
                autocomplete="family-name"
                required
              />
              <Field
                id={fieldId('addressLine1')}
                name="addressLine1"
                label="Address Line 1"
                placeholder="House No., Block No., Street"
                maxlength={255}
                minlength={5}
                autocomplete="street-address"
                required
              />
              <Field
                id={fieldId('addressLine2')}
                name="addressLine2"
                label="Address Line 2"
                placeholder="Town, City, Province, Region"
                maxlength={255}
                minlength={5}
                autocomplete="address-line2"
                required
              />
              <Field
                id={fieldId('phone')}
                name="phone"
                label="Phone"
                type="tel"
                placeholder="+63 9XX-XXX-XXXX"
                pattern={PHONE_INPUT_PATTERN}
                maxlength={32}
                autocomplete="tel"
                required
              />
              <Field
                id={fieldId('username')}
                name="username"
                label="Username"
                placeholder="Username"
                maxlength={255}
                autocomplete="username"
                required
              />

              <Field
                id={fieldId('role')}
                name="role"
                label="Role"
                type="select"
                placeholder=""
                required
              >
                <option value="" disabled selected>
                  Select a role
                </option>
                {rolesForAccountType(accountType).map(([value, label]) => (
                  <option value={value} key={value}>
                    {label}
                  </option>
                ))}
              </Field>

              <div class="mt-2 flex flex-row items-center gap-4">
                <button type="reset" class="btn btn-outline min-w-0 flex-1">
                  Reset
                </button>
                <button type="submit" class="btn btn-neutral min-w-0 flex-1">
                  Submit
                </button>
              </div>
            </fieldset>
          </form>
        </div>
      </div>
    </div>
  );
};
