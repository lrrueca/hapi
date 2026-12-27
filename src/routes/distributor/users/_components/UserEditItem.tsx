import { userRole } from '@lib/config/user.config';
import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const UserEditItem: FC<{ item: User }> = ({ item }) => {
  const drawerId = `user-edit-form-${item.id}`;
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
  const resetButtonProps: Record<string, string> = {
    'hx-post': `/distributor/users/${item.id}/reset-password`,
    'hx-target': '#user-list-wrap',
    'hx-swap': 'outerHTML',
    'hx-confirm':
      'Reset this user password to the default? Unsaved edits in this form will be discarded.',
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
        <div class="menu bg-base-200 flex min-h-full w-80 flex-col gap-2 p-4">
          <label for={drawerId} class="ml-auto">
            <Icon icon="ph:x" />
          </label>
          <form {...formProps}>
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
              <legend class="fieldset-legend text-gray-500">
                Edit User Details
              </legend>

              <label for="user-first-name" class="label">
                First Name
              </label>
              <input
                id="user-first-name"
                name="firstName"
                type="text"
                class="input"
                placeholder="First Name"
                value={item.firstName}
                required
              />

              <label for="user-middle-name" class="label">
                Middle Name
              </label>
              <input
                id="user-middle-name"
                name="middleName"
                type="text"
                class="input"
                placeholder="Middle Name"
                value={item.middleName ?? ''}
              />

              <label for="user-last-name" class="label">
                Last Name
              </label>
              <input
                id="user-last-name"
                name="lastName"
                type="text"
                class="input"
                placeholder="Last Name"
                value={item.lastName}
                required
              />

              <label for="user-address-line-1" class="label">
                Address Line 1
              </label>
              <input
                id="user-address-line-1"
                name="addressLine1"
                type="text"
                class="input"
                placeholder="Address Line 1"
                value={item.addressLine1}
                required
              />

              <label for="user-address-line-2" class="label">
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

              <label for="user-phone-no" class="label">
                Phone No.
              </label>
              <input
                id="user-phone-no"
                name="phone"
                type="tel"
                class="input"
                placeholder="Phone no."
                value={item.phone}
                required
              />

              <label for="user-username" class="label">
                Username
              </label>
              <input
                id="user-username"
                name="username"
                type="text"
                class="input"
                placeholder="Username"
                value={item.username}
                disabled
              />

              <label for="user-role" class="label">
                Role
              </label>
              <select id="user-role" name="role" class="select">
                {userRole.map((ur, idx) =>
                  Object.entries(ur).map(([key, value]) => (
                    <option
                      key={`${idx}-${key}`}
                      value={key}
                      selected={key === item.role}
                    >
                      {value}
                    </option>
                  )),
                )}
              </select>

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

              <button {...resetButtonProps} class="btn btn-outline mt-2">
                Reset Password
              </button>
              <button type="submit" class="btn btn-neutral mt-2">
                Submit
              </button>
            </fieldset>
          </form>
        </div>
      </div>
    </div>
  );
};
