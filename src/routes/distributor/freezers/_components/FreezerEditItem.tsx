import { Icon } from '@components/Icon';
import {
  freezerBrands,
  freezerCapacities,
  freezerModels,
} from '@lib/config/freezer.config';
import type { FC } from 'hono/jsx';

import { Field } from './Field';

/**
 * Edit drawer for a single freezer owned by the logged-in distributor.
 *
 * Wired to `PUT /distributor/freezers/:id` via HTMX. The response swaps
 * the refreshed `#freezer-list-wrap` with `outerHTML`. `barcode` stays
 * editable so a mistyped entry can be corrected; uniqueness is
 * enforced server-side.
 *
 * The HTML structure is identical to `FreezerAddForm` (same fieldset,
 * `Field` components, and Reset/Submit footer); the only differences
 * are the HTMX wiring (endpoint, target) and the per-item drawer-id
 * prefix, which `FreezerItem` depends on.
 */
export const FreezerEditItem: FC<{ item: Freezer }> = ({ item }) => {
  const drawerId = `freezer-edit-form-${item.id}`;
  const fieldId = (name: string) => `${name}-freezer-${item.id}`;

  // `method: 'put'` and the `hx-on::…` attributes are not valid Hono
  // JSX attribute names, so the props are assembled as plain records
  // (same approach as UserEditItem).
  const formProps: Record<string, string> = {
    method: 'put',
    'hx-put': `/distributor/freezers/${item.id}`,
    'hx-target': '#freezer-list-wrap',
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
              <legend class="fieldset-legend">Edit Freezer</legend>

              <Field
                id={fieldId('model')}
                name="model"
                label="Model"
                type="select"
                placeholder=""
                value={item.model}
                required
              >
                {freezerModels.map((m, idx) =>
                  Object.entries(m).map(([key, value]) => (
                    <option
                      key={`${idx}-${key}`}
                      value={key}
                      selected={key === item.model}
                    >
                      {value}
                    </option>
                  )),
                )}
              </Field>

              <Field
                id={fieldId('capacity')}
                name="capacity"
                label="Capacity"
                type="select"
                placeholder=""
                value={String(item.capacity)}
                required
              >
                {freezerCapacities.map((c, idx) => (
                  <option
                    key={`${idx}-${c}`}
                    value={c}
                    selected={String(c) === String(item.capacity)}
                  >
                    {c}
                  </option>
                ))}
              </Field>

              <Field
                id={fieldId('brand')}
                name="brand"
                label="Brand"
                type="select"
                placeholder=""
                value={item.brand}
                required
              >
                {freezerBrands.map((b, idx) =>
                  Object.entries(b).map(([key, value]) => (
                    <option
                      key={`${idx}-${key}`}
                      value={key}
                      selected={key === item.brand}
                    >
                      {value}
                    </option>
                  )),
                )}
              </Field>

              <Field
                id={fieldId('yearModel')}
                name="yearModel"
                label="Year Model"
                type="number"
                placeholder="Year Model"
                value={String(item.yearModel)}
                maxlength={255}
                autocomplete="off"
                required
              />

              <Field
                id={fieldId('barcode')}
                name="barcode"
                label="Barcode"
                placeholder="Barcode"
                value={item.barcode}
                maxlength={255}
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
