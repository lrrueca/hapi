import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

import { Field } from './Field';

/**
 * Add-cabcon drawer. Mirrors the `FreezerAddForm` drawer shell,
 * fieldset, and Reset/Submit footer; the fields are the cabcon
 * code's own: code month, status, start date, and end date.
 *
 * Wired to `POST /distributor/cabcon/code` via HTMX: the response is
 * the refreshed `#cabcon-list-wrap` (list + pagination) swapped in
 * place. Validation errors render per-field through
 * `account-form.js`, the same handlers as the freezer forms.
 */
export const CabconAddForm: FC = () => {
  const drawerId = 'drawer-add-cabcon-form';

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
            hx-post="/distributor/cabcon/code"
            hx-target="#cabcon-list-wrap"
            hx-swap="outerHTML"
            {...{
              // Behavior lives in `public/account-form.js`; these
              // attributes only name the entry point and pass the
              // drawer's toggle id, since htmx compiles an `hx-on`
              // body with `new Function()` and resolves identifiers
              // against the global scope.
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
              <legend class="fieldset-legend">Add Cabcon Code</legend>

              <Field
                id="cabcon-code-month"
                name="codeMonth"
                label="Code Month"
                placeholder="Code Month"
                maxlength={255}
                autocomplete="off"
                required
              />

              <Field
                id="cabcon-code-status"
                name="status"
                label="Status"
                type="select"
                placeholder=""
                required
              >
                <option value="" disabled selected>
                  Select Status
                </option>
                <option value="open">Open</option>
                <option value="closed">Closed</option>
              </Field>

              <Field
                id="cabcon-code-start-date"
                name="startDate"
                label="Start Date"
                type="date"
                placeholder=""
                autocomplete="off"
                required
              />

              <Field
                id="cabcon-code-end-date"
                name="endDate"
                label="End Date"
                type="date"
                placeholder=""
                autocomplete="off"
                required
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
