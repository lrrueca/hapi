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
 * Client-side behavior for the add-account drawer, injected via `hx-on`
 * attributes so the JSX stays declarative.
 *
 * The server returns validation errors as `{ error, fields: { <name>: <msg> } }`
 * with human-readable messages already composed (see `validateAccountPayload`
 * in the handler). This script's job is purely presentation:
 *
 *  - `before:swap` (4xx): cancel the swap so the JSON error never lands in the
 *    account list, then render each message under its own input, mark the input
 *    with daisyUI's `input-error`, show a summary alert, and focus the first
 *    invalid field so the user's eye goes straight to the problem.
 *  - `after:request` (2xx): reset the form, close the drawer, and clear every
 *    error state.
 *  - a delegated `input` listener clears a field's error the moment the user
 *    starts editing it, so a red error never lingers over a corrected input.
 */
export const ON_BEFORE_SWAP = `{
  const ctx = event.detail.ctx;
  if (ctx.response.status < 400) return;
  event.preventDefault();

  const form = event.currentTarget;
  let data;
  try { data = JSON.parse(ctx.text); } catch { data = {}; }
  const fields = data.fields || {};
  const keys = Object.keys(fields);

  // Clear any previous error state before rendering the new one.
  form.querySelectorAll('.input-error, .select-error').forEach((el) => {
    el.classList.remove('input-error');
    el.classList.remove('select-error');
  });
  form.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
  const summary = form.querySelector('#form-error-summary');
  if (summary) summary.innerHTML = '';

  if (keys.length === 0) {
    // No per-field breakdown (e.g. a generic server error): show it once.
    const msg = data.error || 'Something went wrong. Please try again.';
    if (summary) summary.innerHTML = '<div class="alert alert-error"><p class="text-sm">' + msg + '</p></div>';
    return;
  }

  // Summary: how many problems, pointing the user at the fields below.
  if (summary) {
    const noun = keys.length === 1 ? 'a problem' : keys.length + ' problems';
    summary.innerHTML = '<div class="alert alert-error"><p class="text-sm">Please fix ' + noun + ' below.</p></div>';
  }

  // Per-field: the server message under its input + a red border on the input.
  let firstBad = null;
  for (const key of keys) {
    const input = form.querySelector('[name="' + key + '"]');
    const errBox = form.querySelector('.field-error[data-field="' + key + '"]');
    if (errBox) errBox.textContent = fields[key];
    if (input) {
      // daisyUI styles inputs and selects with different error classes.
      input.classList.add(input.tagName === 'SELECT' ? 'select-error' : 'input-error');
      if (!firstBad) firstBad = input;
    }
  }
  if (firstBad) firstBad.focus();
}`;

const ON_AFTER_REQUEST = `{
  const status = event?.detail?.ctx?.response?.status;
  if (status >= 400) return;

  const form = event.currentTarget;
  if (form && typeof form.reset === 'function') form.reset();
  document.getElementById('drawer-add-account-form').checked = false;

  // Clear all error state on success.
  form.querySelectorAll('.input-error, .select-error').forEach((el) => {
    el.classList.remove('input-error');
    el.classList.remove('select-error');
  });
  form.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
  const summary = form.querySelector('#form-error-summary');
  if (summary) summary.innerHTML = '';
}`;

/**
 * Clear a single field's error as soon as the user edits it, so a red message
 * never sits under an input that is already being corrected. Bound once via
 * event delegation on the form.
 */
export const ON_INPUT = `{
  const form = event.currentTarget;
  const name = event.target?.name;
  if (!name) return;
  const input = form.querySelector('[name="' + name + '"]');
  if (input) {
    input.classList.remove('input-error');
    input.classList.remove('select-error');
  }
  const errBox = form.querySelector('.field-error[data-field="' + name + '"]');
  if (errBox) errBox.textContent = '';
  const summary = form.querySelector('#form-error-summary');
  if (summary && !form.querySelector('.input-error, .select-error')) summary.innerHTML = '';
}`;

/**
 * A single labeled form field with a dedicated slot for its validation error.
 *
 * The error slot (`.field-error[data-field]`) is populated by the `before:swap`
 * handler from the server's per-field message; the input gains `input-error`
 * for a red border. Keeping the slot beside the input is what makes the error
 * read as belonging to that field instead of a detached list at the bottom.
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
  children,
}) => (
  <div class="form-control w-full">
    <label for={id} class="label">
      <span class="label-text">{label}</span>
    </label>
    {type === 'select' ? (
      <select
        id={id}
        name={name}
        class="select w-full"
        value={value}
        required={required}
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
      />
    )}
    {/* Error slot: filled per-field by the before:swap handler. Empty by
        default so it takes no space until there is something to show. */}
    <div
      class="field-error text-error mt-1 text-sm"
      data-field={name}
      role="alert"
    />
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
              'hx-on::before:swap': ON_BEFORE_SWAP,
              'hx-on::after:request': ON_AFTER_REQUEST,
              // Single colon: binds to the native DOM `input` event directly
              // (double-colon `hx-on::input` would mean the htmx event
              // `htmx:input`, which does not exist). The event bubbles, so a
              // listener on the form catches edits to every child input.
              'hx-on:input': ON_INPUT,
            }}
          >
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
              <legend class="fieldset-legend">Add Account</legend>

              {/* Summary alert: rendered by the before:swap handler on error.
                  Sits above the fields so the user sees "there are problems"
                  before scanning for which ones. */}
              <div id="form-error-summary" class="mb-2" />

              <Field
                id="add-account-type"
                name="type"
                label="Account Type"
                type="select"
                placeholder=""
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
                required
              />

              <Field
                id="add-addressLine1"
                name="addressLine1"
                label="Address Line 1"
                placeholder="Address Line 1"
                minlength={5}
                maxlength={255}
                required
              />

              <Field
                id="add-addressLine2"
                name="addressLine2"
                label="Address Line 2"
                placeholder="Town, City, Province, Region"
                minlength={5}
                maxlength={255}
                required
              />

              <Field
                id="add-phone"
                name="phone"
                label="Phone No."
                type="tel"
                placeholder="Phone no."
                pattern="(?:(?:\+?63|0)?[\s.-]*)?(?:9(?:[\s.-]?\d){9}|[2-8](?:[\s.-]?\d){7,10})"
                title="Philippine mobile (9XX XXX XXXX, 09XX XXX XXXX, or +63 9XX XXX XXXX) or landline (2XXXXXXX, 02 XXXX XXXX)"
                maxlength={32}
                required
              />

              <Field
                id="add-sapCode"
                name="sapCode"
                label="SAP Code"
                placeholder="SAP Code"
                maxlength={26}
              />

              <Field
                id="add-isrCode"
                name="isrCode"
                label="ISR Code"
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
