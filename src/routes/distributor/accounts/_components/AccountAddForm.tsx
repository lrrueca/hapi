import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import { PHONE_INPUT_PATTERN } from '../_helpers';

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
 * A single labeled form field.
 *
 * The validation-error slot is NOT rendered here: it is created on demand by
 * `ensureErrorSlot` in the `before:swap` handler, because an always-present
 * empty slot reserves a grid row in the fieldset and adds dead space between
 * the legend and the inputs. Keeping the slot directly under its input is what
 * makes an error read as belonging to that field rather than a detached list.
 */
interface FieldProps {
  id: string;
  name: string;
  label: string;
  type?: string;
  placeholder: string;
  /** Prefilled value. Omit (or pass undefined) for an empty field. */
  value?: string;
  required?: boolean;
  minlength?: number;
  maxlength?: number;
  pattern?: string;
  title?: string;
  /**
   * Hints the browser's autofill engine about the field's meaning.
   *
   * Without this Chrome warns that a required field it recognises by name
   * (`name`, `tel`, street address) has no `autocomplete` token, and it may
   * skip or mis-guess the fill. Custom business codes carry no standard token,
   * so they use `off` to keep the browser from mistaking them for a personal
   * detail such as a name or email.
   */
  autocomplete?: string;
  children?: unknown;
}

export const Field: FC<FieldProps> = ({
  id,
  name,
  label,
  type = 'text',
  placeholder,
  value,
  required,
  minlength,
  maxlength,
  pattern,
  title,
  autocomplete,
  children,
}) => (
  <div class="w-full">
    <label for={id}>{label}</label>
    {type === 'select' ? (
      <select
        id={id}
        name={name}
        class="select w-full"
        value={value}
        required={required}
        autocomplete={autocomplete}
      >
        {children}
      </select>
    ) : (
      <input
        id={id}
        name={name}
        type={type}
        class="input w-full"
        placeholder={placeholder}
        value={value}
        required={required}
        minlength={minlength}
        maxlength={maxlength}
        pattern={pattern}
        title={title}
        autocomplete={autocomplete}
      />
    )}
  </div>
);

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
              // Behavior lives in `public/account-form.js`; these attributes
              // only name the entry point and pass the drawer's toggle id,
              // since htmx compiles an `hx-on` body with `new Function()` and
              // resolves identifiers against the global scope.
              'hx-on::before:swap': 'accountForm.onBeforeSwap(event)',
              'hx-on::after:request':
                "accountForm.onAfterSubmitAdd(event, 'drawer-add-account-form')",
              // Single colon: binds to the native DOM `input` event directly
              // (double-colon `hx-on::input` would mean the htmx event
              // `htmx:input`, which does not exist). The event bubbles, so a
              // listener on the form catches edits to every child input.
              'hx-on:input': 'accountForm.onFieldInput(event)',
            }}
          >
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
              <legend class="fieldset-legend">Add Account</legend>

              <Field
                id="add-account-type"
                name="type"
                label="Account Type"
                type="select"
                placeholder=""
                autocomplete="off"
                required
              >
                {/* Only the distributor's child tiers are creatable here.
                    `distributor` is omitted so the form cannot offer it, and
                    the handler rejects it server-side regardless. `hapistore`
                    is excluded too: its parent is a dealer, so it is created
                    from a dealer's manage page. */}
                <option disabled selected value="">
                  Select Account Type
                </option>
                {CREATABLE_TYPES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Field>

              <Field
                id="add-account-name"
                name="name"
                label="Account Name"
                placeholder="Name"
                maxlength={255}
                autocomplete="organization"
                required
              />

              <Field
                id="add-addressLine1"
                name="addressLine1"
                label="Address Line 1"
                placeholder="House No., Block No., Street"
                minlength={5}
                maxlength={255}
                autocomplete="street-address"
                required
              />

              <Field
                id="add-addressLine2"
                name="addressLine2"
                label="Address Line 2"
                placeholder="Town, City, Province, Region"
                minlength={5}
                maxlength={255}
                autocomplete="address-line2"
                required
              />

              <Field
                id="add-phone"
                name="phone"
                label="Phone No."
                type="tel"
                placeholder="+63 9XX-XXX-XXXX"
                autocomplete="tel"
                pattern={PHONE_INPUT_PATTERN}
                maxlength={32}
                required
              />

              <Field
                id="add-sapCode"
                name="sapCode"
                label="SAP Code"
                placeholder="SAP Code"
                maxlength={26}
                autocomplete="off"
              />

              <Field
                id="add-isrCode"
                name="isrCode"
                label="ISR Code"
                placeholder="ISR Code"
                maxlength={26}
                autocomplete="off"
              />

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
