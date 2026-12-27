import { Icon } from '@components/Icon';
import { userRole } from '@lib/config/user.config';
import type { FC } from 'hono/jsx';

// Roles for the logged-in distributor's own account only:
// distributor-admin and distributor-user. The handler re-checks the
// tier server-side, so a forged role is rejected regardless.
const DISTRIBUTOR_ROLES = userRole
  .flatMap((entry) => Object.entries(entry))
  .filter(([value]) => value.startsWith('distributor-'));

export const UserAddForm: FC = () => {
  return (
    <div class="drawer drawer-end">
      <input id="drawer-add-user-form" type="checkbox" class="drawer-toggle" />
      <div class="drawer-side">
        <label
          for="drawer-add-user-form"
          aria-label="close sidebar"
          class="drawer-overlay"
        />
        <div class="menu bg-base-200 relative min-h-full w-full p-4 sm:w-80">
          <div class="absolute right-0 w-min">
            <label
              for="drawer-add-user-form"
              class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
            >
              <Icon icon="ph:x" />
            </label>
          </div>

          <form
            method="post"
            hx-post="/distributor/users"
            hx-target="#user-list-wrap"
            hx-swap="outerHTML"
            {...{
              // Behavior lives in `public/account-form.js`; these
              // attributes only name the entry point and pass the
              // drawer's toggle id, since htmx compiles an `hx-on`
              // body with `new Function()` and resolves identifiers
              // against the global scope.
              'hx-on::before:swap': 'accountForm.onBeforeSwap(event)',
              'hx-on::after:request':
                "accountForm.onAfterSubmitAdd(event, 'drawer-add-user-form')",
              'hx-on:input': 'accountForm.onFieldInput(event)',
            }}
          >
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
              <legend class="fieldset-legend">Add User</legend>

              <label for="user-first-name" class="label">
                First Name
              </label>
              <input
                id="user-first-name"
                name="firstName"
                type="text"
                class="input"
                placeholder="First Name"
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
                required
              />

              <label for="user-address-line-2" class="label">
                Address Line 2
              </label>
              <input
                id="user-address-line-2"
                name="addressLine2"
                type="text"
                class="input"
                placeholder="Town, City, Province, Region"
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
                required
              />

              <label for="user-role" class="label">
                Role
              </label>

              <select id="user-role" name="role" class="select">
                <option selected disabled>
                  Select User Role
                </option>
                {DISTRIBUTOR_ROLES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>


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
