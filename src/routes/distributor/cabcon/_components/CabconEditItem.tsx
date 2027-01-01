import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

import { Field } from './Field';

/**
 * Edit drawer for a single cabcon code authored by the logged-in
 * distributor.
 *
 * Wired to `PUT /distributor/cabcon/code/:id` via HTMX. The response
 * swaps the refreshed `#cabcon-list-wrap` with `outerHTML`.
 * `codeMonth` stays editable so a mistyped entry can be corrected;
 * uniqueness is enforced server-side.
 *
 * The HTML structure is identical to `CabconAddForm` (same fieldset,
 * `Field` components, and Reset/Submit footer); the only differences
 * are the HTMX wiring (endpoint, target) and the per-item drawer-id
 * prefix, which `CabconItem` depends on.
 */

/** Format a `date`-mode value (Date or ISO string) as `yyyy-mm-dd`. */
const formatDate = (value: Date | string): string => {
  if (typeof value === 'string') return value.slice(0, 10);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
};

export const CabconEditItem: FC<{ item: Cabcon }> = ({ item }) => {
  const drawerId = `cabcon-edit-form-${item.id}`;
  const fieldId = (name: string) => `${name}-cabcon-${item.id}`;

  // `method: 'put'` and the `hx-on::…` attributes are not valid Hono
  // JSX attribute names, so the props are assembled as plain records
  // (same approach as FreezerEditItem).
  const formProps: Record<string, string> = {
    method: 'put',
    'hx-put': `/distributor/cabcon/code/${item.id}`,
    'hx-target': '#cabcon-list-wrap',
    'hx-swap': 'outerHTML',
    // Behavior lives in `public/account-form.js`; these attributes
    // only name the entry point and pass the drawer's toggle id,
    // since htmx compiles an `hx-on` body with `new Function()` and
    // resolves identifiers against the global scope.
    'hx-on::before:swap': 'accountForm.onBeforeSwap(event)',
    'hx-on::after:request': `accountForm.onAfterSubmitEdit(event, '${drawerId}')`,
    'hx-on:input': 'accountForm.onFieldInput(event)',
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
              <legend class="fieldset-legend">Edit Cabcon Code</legend>

              <Field
                id={fieldId('codeMonth')}
                name="codeMonth"
                label="Code Month"
                placeholder="Code Month"
                value={item.codeMonth}
                maxlength={255}
                autocomplete="off"
                required
              />

              <Field
                id={fieldId('status')}
                name="status"
                label="Status"
                type="select"
                placeholder=""
                value={item.status ? 'open' : 'closed'}
                required
              >
                <option value="open" selected={item.status === true}>
                  Open
                </option>
                <option value="closed" selected={item.status === false}>
                  Closed
                </option>
              </Field>

              <Field
                id={fieldId('startDate')}
                name="startDate"
                label="Start Date"
                type="date"
                placeholder=""
                value={formatDate(item.startDate)}
                autocomplete="off"
                required
              />

              <Field
                id={fieldId('endDate')}
                name="endDate"
                label="End Date"
                type="date"
                placeholder=""
                value={formatDate(item.endDate)}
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
