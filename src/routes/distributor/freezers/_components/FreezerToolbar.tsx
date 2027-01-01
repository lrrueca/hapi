import { FreezerPlus } from '@components/FreezerIcon';
import { Icon } from '@components/Icon';
import {
  freezerBrands,
  freezerCapacities,
  freezerModels,
} from '@lib/config/freezer.config';
import type { FC } from 'hono/jsx';

import {
  FREEZER_DEPLOYMENT_STATUS_LABELS,
  type FreezerDeploymentStatus,
  type FreezerListQuery,
} from '../freezers.handler';

const DEPLOYMENT_STATUS_OPTIONS: {
  value: FreezerDeploymentStatus | 'all';
  label: string;
}[] = [
  { value: 'all', label: 'All' },
  { value: 'warehouse', label: FREEZER_DEPLOYMENT_STATUS_LABELS.warehouse },
  { value: 'deployed', label: FREEZER_DEPLOYMENT_STATUS_LABELS.deployed },
  {
    value: 'in-transit-pullout',
    label: FREEZER_DEPLOYMENT_STATUS_LABELS['in-transit-pullout'],
  },
  {
    value: 'subject-for-pullout',
    label: FREEZER_DEPLOYMENT_STATUS_LABELS['subject-for-pullout'],
  },
];

const SORT_OPTIONS = [
  { value: 'created_at:desc', label: 'Newest first' },
  { value: 'created_at:asc', label: 'Oldest first' },
  { value: 'brand:asc', label: 'Brand A–Z' },
  { value: 'brand:desc', label: 'Brand Z–A' },
  { value: 'model:asc', label: 'Model A–Z' },
  { value: 'model:desc', label: 'Model Z–A' },
  { value: 'capacity:asc', label: 'Capacity low to high' },
  { value: 'capacity:desc', label: 'Capacity high to low' },
  { value: 'year_model:desc', label: 'Year model newest first' },
  { value: 'year_model:asc', label: 'Year model oldest first' },
  { value: 'barcode:asc', label: 'Barcode A–Z' },
  { value: 'barcode:desc', label: 'Barcode Z–A' },
];

export const FreezerToolbar: FC<{ query: FreezerListQuery }> = ({ query }) => {
  // Mirrors the users toolbar: `hx-on::…` is not a valid Hono JSX
  // attribute name, so the HTMX props are assembled as a plain record
  // and spread. A successful request closes the dialog (the dialog id
  // has hyphens, so named-element access would parse as subtraction).
  const formProps: Record<string, string> = {
    method: 'get',
    'hx-get': '/distributor/freezers',
    'hx-target': '#freezer-list-wrap',
    'hx-swap': 'outerHTML',
    'hx-push-url': 'true',
    'hx-on::after:request':
      "if (event.detail.ctx.response.status < 400) document.getElementById('freezer-search-dialog').close()",
  };
  return (
    <>
      <div class="flex flex-row gap-2 place-self-center justify-self-end px-4">
        <a
          href="/distributor/deployments"
          class="btn btn-outline btn-compact tooltip tooltip-top rounded-full"
          data-tip="Deployments"
        >
          <Icon icon="ph:calendar-blank" />
        </a>

        {/* search and filter */}
        <button
          type="button"
          aria-label="Search and Filter"
          class="btn btn-outline btn-compact tooltip tooltip-top tooltip-end rounded-full"
          data-tip="Search and Filter"
          onclick="document.getElementById('freezer-search-dialog').showModal()"
        >
          <Icon icon="ph:sliders-horizontal" />
        </button>

        <dialog id="freezer-search-dialog" class="modal modal-top">
          <div class="modal-box rounded-b-box mx-auto flex w-[clamp(320px,100%,600px)] max-w-[calc(100vw-2rem)] flex-col gap-4">
            <div class="modal-action mt-0">
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="Close"
                  class="btn btn-sm btn-ghost"
                >
                  <Icon icon="ph:x" />
                </button>
              </form>
            </div>

            <form {...formProps} class="flex flex-col gap-4">
              {/* search */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                <legend class="fieldset-legend">Search</legend>
                <label class="input mx-auto w-full">
                  <Icon icon="ph:magnifying-glass" />
                  <input
                    id="search-freezer"
                    type="search"
                    name="q"
                    value={query.q}
                    placeholder="Search by Barcode, Brand, or Model"
                    autofocus
                  />
                </label>
                <span class="text-xs">Search by Barcode, Brand, or Model</span>
              </fieldset>

              {/* deployment status: radios submit immediately on change */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                <legend class="fieldset-legend">Deployment Status</legend>
                <div class="flex flex-col gap-4">
                  {DEPLOYMENT_STATUS_OPTIONS.map((option) => (
                    <label class="label cursor-pointer gap-3 py-1 sm:w-[18ch]">
                      <input
                        type="radio"
                        name="deploymentStatus"
                        value={option.value}
                        class="radio radio-sm"
                        checked={query.deploymentStatus === option.value}
                        hx-on:change="htmx.trigger(this.closest('form'), 'submit')"
                      />
                      <span class="label-text text-base text-gray-500">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* filters: applied on Apply */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                <legend class="fieldset-legend">Filter</legend>
                <div class="flex flex-col gap-4">
                  <div class="flex flex-col gap-2">
                    <label for="select-freezer-model">Model</label>
                    <select
                      id="select-freezer-model"
                      name="model"
                      class="select select-bordered w-full"
                    >
                      <option value="">All Models</option>
                      {freezerModels.map((m, idx) =>
                        Object.entries(m).map(([key, value]) => (
                          <option
                            key={`${idx}-${key}`}
                            value={key}
                            selected={query.model === key}
                          >
                            {value}
                          </option>
                        )),
                      )}
                    </select>
                  </div>
                  <div class="flex flex-col gap-2">
                    <label for="select-freezer-brand">Brand</label>
                    <select
                      id="select-freezer-brand"
                      name="brand"
                      class="select select-bordered w-full"
                    >
                      <option value="">All Brands</option>
                      {freezerBrands.map((b, idx) =>
                        Object.entries(b).map(([key, value]) => (
                          <option
                            key={`${idx}-${key}`}
                            value={key}
                            selected={query.brand === key}
                          >
                            {value}
                          </option>
                        )),
                      )}
                    </select>
                  </div>
                  <div class="flex flex-col gap-2">
                    <label for="select-freezer-capacity">Capacity</label>
                    <select
                      id="select-freezer-capacity"
                      name="capacity"
                      class="select select-bordered w-full"
                    >
                      <option value="">All Capacities</option>
                      {freezerCapacities.map((c, idx) => (
                        <option
                          key={`${idx}-${c}`}
                          value={c}
                          selected={query.capacity === String(c)}
                        >
                          {c} cu
                        </option>
                      ))}
                    </select>
                  </div>
                  <div class="flex flex-col gap-2">
                    <label for="freezer-filter-year-model">Year Model</label>
                    <input
                      id="freezer-filter-year-model"
                      type="number"
                      name="yearModel"
                      class="input w-full"
                      placeholder="Year Model"
                      value={query.yearModel}
                    />
                  </div>
                </div>
              </fieldset>

              {/* sort */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                <legend class="fieldset-legend">Sort</legend>
                <select
                  id="select-freezer-sort"
                  name="sort"
                  class="select select-bordered w-full"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option
                      value={option.value}
                      selected={option.value === `${query.sort}:${query.dir}`}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </fieldset>

              <div class="mt-4 flex justify-end gap-2">
                <button type="reset" class="btn btn-outline btn-compact">
                  Reset
                </button>
                <button type="submit" class="btn btn-neutral btn-compact">
                  Apply
                </button>
              </div>
            </form>
          </div>
        </dialog>

        {/* add freezer button */}
        <label
          for="drawer-add-freezer-form"
          class="btn btn-neutral btn-compact tooltip tooltip-top tooltip-end rounded-full"
          data-tip="New Freezer"
        >
          <FreezerPlus width={30} height={30} />
        </label>
      </div>
    </>
  );
};
