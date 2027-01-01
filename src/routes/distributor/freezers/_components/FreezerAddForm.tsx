import { Icon } from '@components/Icon';
import {
  freezerBrands,
  freezerCapacities,
  freezerModels,
} from '@lib/config/freezer.config';
import type { FC } from 'hono/jsx';

import { Field } from './Field';

/**
 * Add-freezer drawer. Mirrors the `UserAddForm` drawer shell, fieldset,
 * and Reset/Submit footer; the fields are the freezer's own: model,
 * capacity, brand, year model, and barcode.
 *
 * Wired to `POST /distributor/freezers` via HTMX: the response is the
 * refreshed `#freezer-list-wrap` (list + pagination) swapped in place.
 * Validation errors render
 * per-field through `account-form.js`, the same handlers as the user
 * forms.
 */
export const FreezerAddForm: FC = () => {
  const drawerId = 'drawer-add-freezer-form';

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
            hx-post="/distributor/freezers"
            hx-target="#freezer-list-wrap"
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
              <legend class="fieldset-legend">Add Freezer</legend>

              <Field
                id="freezer-model"
                name="model"
                label="Model"
                type="select"
                placeholder=""
                required
              >
                <option value="" disabled selected>
                  Select Model
                </option>
                {freezerModels.map((m, idx) =>
                  Object.entries(m).map(([key, value]) => (
                    <option key={`${idx}-${key}`} value={key}>
                      {value}
                    </option>
                  )),
                )}
              </Field>

              <Field
                id="freezer-capacity"
                name="capacity"
                label="Capacity"
                type="select"
                placeholder=""
                required
              >
                <option value="" disabled selected>
                  Select Capacity
                </option>
                {freezerCapacities.map((c, idx) => (
                  <option key={`${idx}-${c}`} value={c}>
                    {c}
                  </option>
                ))}
              </Field>

              <Field
                id="freezer-brand"
                name="brand"
                label="Brand"
                type="select"
                placeholder=""
                required
              >
                <option value="" disabled selected>
                  Select Brand
                </option>
                {freezerBrands.map((b, idx) =>
                  Object.entries(b).map(([key, value]) => (
                    <option key={`${idx}-${key}`} value={key}>
                      {value}
                    </option>
                  )),
                )}
              </Field>

              <Field
                id="freezer-year-model"
                name="yearModel"
                label="Year Model"
                type="number"
                placeholder="Year Model"
                maxlength={255}
                autocomplete="off"
                required
              />

              <Field
                id="freezer-barcode"
                name="barcode"
                label="Barcode"
                placeholder="Barcode"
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
