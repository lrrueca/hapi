import { userRole } from '@lib/config/user.config';
import {
  PHONE_INPUT_PATTERN,
  PHONE_INPUT_TITLE,
} from '@lib/config/phone.config';
import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

import { Field } from './Field';

/**
 * Roles offered for an account type: every role in that tier. Mirror of
 * `rolesForAccountType` in the accounts slice — slices do not import each
 * other's `_components`, so the helper is duplicated here.
 */
const rolesForAccountType = (accountType: string) => {
  const tier = accountType === 'direct-store' ? 'direct-store' : accountType;
  return userRole
    .flatMap((entry) => Object.entries(entry))
    .filter(([value]) => value.startsWith(`${tier}-`));
};

/**
 * Edit drawer for a single user of the logged-in distributor's branch.
 *
 * Wired to `PUT /distributor/users/:userId` via HTMX. The response swaps
 * the refreshed `#user-list-wrap` with `outerHTML` — the drawer is a
 * sibling of the list, so a destructive swap is safe. `username` is
 * immutable (it is the login identity) and shown read-only. There is no
 * password field: passwords are only ever set to the backend default
 * (on create, and via the separate Reset Password button → `POST
 * …/:userId/reset-password`), so the user changes their own password
 * after first login.
 *
 * The HTML structure is identical to `AccountUserEditItem` (accounts
 * slice); the only differences are the HTMX wiring (endpoint, target,
 * swap) and the drawer-id prefix, which `UserItem` depends on.
 */
export const UserEditItem: FC<{ item: User; accountType: string }> = ({
  item,
  accountType,
}) => {
  const drawerId = `user-edit-form-${item.id}`;
  const fieldId = (name: string) => `${name}-user-${item.id}`;

  // `method: 'put'` and the `hx-on::…` attributes are not valid Hono
  // JSX attribute names, so the props are assembled as plain records
  // (same approach as AccountEditItem).
  const formProps: Record<string, string> = {
    method: 'put',
    'hx-put': `/distributor/users/${item.id}`,
    'hx-target': '#user-list-wrap',
    'hx-swap': 'outerHTML',
    // Behavior lives in `public/account-form.js`; these attributes
    // only name the entry point and pass the drawer's toggle id,
    // since htmx compiles an `hx-on` body with `new Function()` and
    // resolves identifiers against the global scope.
    'hx-on::before:swap': 'accountForm.onBeforeSwap(event)',
    'hx-on::after:request': `accountForm.onAfterSubmitEdit(event, '${drawerId}')`,
    'hx-on:input': 'accountForm.onFieldInput(event)',
  };

  // Reset Password is a plain button inside the edit form, not a submit:
  // it POSTs only its own request (no form values), swaps
  // `#user-list-wrap` like the other user actions, and closes the
  // drawer on success only.
  const resetButtonProps: Record<string, string> = {
    type: 'button',
    'hx-post': `/distributor/users/${item.id}/reset-password`,
    'hx-target': '#user-list-wrap',
    'hx-swap': 'outerHTML',
    'hx-confirm':
      "Reset this user's password to the default password? Any unsaved edits in this form will be discarded.",
    'hx-on::after:request': `accountForm.onAfterResetPassword(event, '${drawerId}')`,
  };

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

          <form {...formProps}>
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
              <legend class="fieldset-legend">Edit User</legend>

              <Field
                id={fieldId('firstName')}
                name="firstName"
                label="First Name"
                placeholder="First Name"
                value={item.firstName}
                maxlength={255}
                autocomplete="given-name"
                required
              />
              <Field
                id={fieldId('middleName')}
                name="middleName"
                label="Middle Name"
                placeholder="Middle Name"
                value={item.middleName ?? ''}
                maxlength={255}
                autocomplete="additional-name"
              />
              <Field
                id={fieldId('lastName')}
                name="lastName"
                label="Last Name"
                placeholder="Last Name"
                value={item.lastName}
                maxlength={255}
                autocomplete="family-name"
                required
              />
              <Field
                id={fieldId('addressLine1')}
                name="addressLine1"
                label="Address Line 1"
                placeholder="Address Line 1"
                value={item.addressLine1}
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
                value={item.addressLine2}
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
                value={item.phone}
                pattern={PHONE_INPUT_PATTERN}
                title={PHONE_INPUT_TITLE}
                maxlength={32}
                autocomplete="tel"
                required
              />

              <div class="form-control w-full">
                <label for={fieldId('username')}>
                  <span>Username</span>
                </label>
                <input
                  id={fieldId('username')}
                  name="username"
                  type="text"
                  class="input input-bordered w-full cursor-not-allowed"
                  value={item.username}
                  readOnly
                />
              </div>

              <Field
                id={fieldId('role')}
                name="role"
                label="Role"
                type="select"
                placeholder=""
                value={item.role}
                required
              >
                {rolesForAccountType(accountType).map(([value, label]) => (
                  <option
                    value={value}
                    key={value}
                    selected={value === item.role}
                  >
                    {label}
                  </option>
                ))}
                {/* `access` is many-to-many, so a user can hold a role
                                    outside this account's tier. Preserve it as an
                                    option instead of silently defaulting the
                                    select to the first tier role on submit. */}
                {!rolesForAccountType(accountType).some(
                  ([value]) => value === item.role,
                ) && (
                    <option value={item.role} key={item.role} selected>
                      {item.role}
                    </option>
                  )}
              </Field>

              <label class="label mt-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="isActive"
                  value="true"
                  class="checkbox"
                  checked={item.isActive}
                />
                <span class="label-text text-sm text-gray-500">Is Active</span>
              </label>

              <div class="mt-2 flex flex-row items-center gap-4">
                <button
                  {...resetButtonProps}
                  class="btn btn-outline min-w-0 flex-1"
                >
                  Reset Password
                </button>
                <button
                  type="submit"
                  class="btn btn-neutral min-w-0 flex-1">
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
