import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import { Field, ON_BEFORE_SWAP, ON_INPUT } from './AccountAddForm';

/**
 * Edit drawer for a single account.
 *
 * Wired to `PUT /distributor/accounts/:id` via HTMX (`hx-put`): the form
 * submits the account id (hidden `id` field) and the active flag (hidden
 * `isActive` field, kept in sync by the checkbox). Type, parent, and
 * distributor are displayed but not editable — they are immutable through the
 * handler.
 *
 * Post-submit behaviour depends on `variant`:
 * - List (default): the response swaps the refreshed account list into
 *   `#account-list`. The current filter / sort / page state is carried through
 *   the request query string so the list keeps the applied view.
 * - `details` (manage page): the response is the refreshed account-details
 *   panel, swapped into `#account-details-<accountId>` so the update is visible
 *   immediately; the drawer is then closed. `variant` is submitted as a form
 *   field telling the handler which fragment to return.
 *
 * Validation mirrors the add form: the handler throws a `ValidationError`
 * rendered as `{ error, fields }`, and the shared `ON_BEFORE_SWAP` script
 * paints each message under its own input (see `AccountAddForm`). The one
 * difference is post-submit behaviour — the edit form must NOT reset, since it
 * is prefilled with the account's current values; a reset would blank them.
 */
export const AccountEditItem: FC<{
  item: Account;
  query?: string;
  variant?: 'list' | 'details';
}> = ({ item, query = '', variant = 'list' }) => {
  const drawerId = `account-edit-form-${item.id}`;
  const isDetails = variant === 'details';

  // This drawer renders once per list row, so every field id must be
  // namespaced by the account id. Without it the page carries one set of
  // `account-name` / `phone` / … ids per row, and each `<label for>` focuses
  // the FIRST match — clicking row 7's labels would edit row 1's inputs.
  //
  // The form field `name` attributes stay un-namespaced: they are what the
  // browser submits and what the handler's `field()` reads.
  const fieldId = (name: string) => `${name}-${item.id}`;

  // Close the drawer and clear any error state on success. Unlike the add
  // form, this does NOT call form.reset() — the inputs are prefilled with the
  // account's current values, and wiping them would leave the drawer blank on
  // reopen. The drawer is closed via its checkbox toggle.
  const onAfterRequest = `{
  const status = event?.detail?.ctx?.response?.status;
  if (status >= 400) return;
  const form = event.currentTarget;
  document.getElementById(${JSON.stringify(drawerId)}).checked = false;
  form.querySelectorAll('.input-error, .select-error').forEach((el) => {
    el.classList.remove('input-error');
    el.classList.remove('select-error');
  });
  form.querySelectorAll('.field-error').forEach((el) => { el.textContent = ''; });
  const summary = form.querySelector('#form-error-summary');
  if (summary) summary.innerHTML = '';
}`;

  const formProps: Record<string, string | undefined> = {
    method: 'put',
    'hx-put': `/distributor/accounts/${item.id}${query}`,
    'hx-on::before:swap': ON_BEFORE_SWAP,
    'hx-on::after:request': onAfterRequest,
    // Single colon: binds to the native DOM `input` event (double-colon would
    // mean the htmx event `htmx:input`, which does not exist). The event
    // bubbles, so a listener on the form catches edits to every child input.
    'hx-on:input': ON_INPUT,
  };
  if (isDetails) {
    // Detail-page variant. htmx falls back to the source element itself as the
    // swap target when `hx-target` is unset, so the target must be set
    // explicitly.
    formProps['hx-target'] = `#account-details-${item.id}`;
    formProps['hx-swap'] = 'outerHTML';
  } else {
    // List variant: morph the refreshed list into #account-list rather than
    // replacing it. The edit drawer lives inside the list, so an outerHTML
    // swap would destroy the open drawer mid-close-transition and snap it
    // shut. Morphing merges the new rows into the existing DOM, preserving
    // the drawer element so its daisyUI slide-out transition can finish.
    formProps['hx-target'] = '#account-list';
    formProps['hx-swap'] = 'outerMorph';
  }

  return (
    <div class="drawer drawer-end">
      <input id={drawerId} type="checkbox" class="drawer-toggle" />
      <div class="drawer-side">
        <label
          for={drawerId}
          aria-label="close sidebar"
          class="drawer-overlay"
        />
        <div class="menu bg-base-200 flex min-h-full w-full flex-col gap-2 p-4 sm:w-80">
          <label for={drawerId} class="ml-auto cursor-pointer">
            <Icon icon="ph:x" />
          </label>
          <form {...formProps}>
            <input type="hidden" name="id" value={item.id} />
            {isDetails && (
              <input type="hidden" name="variant" value="details" />
            )}
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
              <legend class="fieldset-legend text-gray-500">
                Edit Account Details
              </legend>

              {/* Summary alert: rendered by the before:swap handler on error.
                  Sits above the fields so the user sees "there are problems"
                  before scanning for which ones. */}
              <div id="form-error-summary" class="mb-2" />

              {/* Account type is immutable through the handler, so it is shown
                  but not editable. Rendered as a disabled select for parity
                  with the add form's type field. */}
              <div class="form-control w-full">
                <label class="label">
                  <span class="label-text">Account Type</span>
                </label>
                <select class="select w-full" disabled>
                  <option selected>{_.startCase(item.type)}</option>
                </select>
              </div>

              <Field
                id={fieldId('account-name')}
                name="name"
                label="Account Name"
                placeholder="Name"
                value={item.name}
                maxlength={255}
                required
              />

              <Field
                id={fieldId('addressLine1')}
                name="addressLine1"
                label="Address Line 1"
                placeholder="Address Line 1"
                value={item.addressLine1}
                minlength={5}
                maxlength={255}
                required
              />

              <Field
                id={fieldId('addressLine2')}
                name="addressLine2"
                label="Address Line 2"
                placeholder="Town, City, Province, Region"
                value={item.addressLine2}
                minlength={5}
                maxlength={255}
                required
              />

              <Field
                id={fieldId('phone')}
                name="phone"
                label="Phone No."
                type="tel"
                placeholder="Phone no."
                value={item.phone}
                pattern="(?:(?:\+?63|0)?[\s.-]*)?(?:9(?:[\s.-]?\d){9}|[2-8](?:[\s.-]?\d){7,10})"
                title="Philippine mobile (9XX XXX XXXX, 09XX XXX XXXX, or +63 9XX XXX XXXX) or landline (2XXXXXXX, 02 XXXX XXXX)"
                maxlength={32}
                required
              />

              <Field
                id={fieldId('sapCode')}
                name="sapCode"
                label="SAP Code"
                placeholder="SAP Code"
                value={item.sapCode ?? ''}
                maxlength={26}
              />

              <Field
                id={fieldId('isrCode')}
                name="isrCode"
                label="ISR Code"
                placeholder="ISR Code"
                value={item.isrCode ?? ''}
                maxlength={26}
              />

              {/* isActive is submitted as a checkbox field: when checked the
                  browser sends 'on', otherwise it is omitted entirely. The
                  PUT handler treats both as the boolean flag. */}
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
