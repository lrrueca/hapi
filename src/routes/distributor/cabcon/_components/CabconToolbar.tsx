import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

import {
  CABCON_STATUS_LABELS,
  type CabconListQuery,
  type CabconStatusValue,
} from '../cabcon.handler';

const STATUS_OPTIONS: { value: CabconStatusValue | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: CABCON_STATUS_LABELS.open },
  { value: 'closed', label: CABCON_STATUS_LABELS.closed },
];

const SORT_OPTIONS = [
  { value: 'created_at:desc', label: 'Newest first' },
  { value: 'created_at:asc', label: 'Oldest first' },
  { value: 'code_month:asc', label: 'Code Month A–Z' },
  { value: 'code_month:desc', label: 'Code Month Z–A' },
  { value: 'start_date:desc', label: 'Start date newest first' },
  { value: 'start_date:asc', label: 'Start date oldest first' },
  { value: 'end_date:desc', label: 'End date newest first' },
  { value: 'end_date:asc', label: 'End date oldest first' },
];

export const CabconToolbar: FC<{ query: CabconListQuery }> = ({ query }) => {
  // Mirrors the freezer toolbar: `hx-on::…` is not a valid Hono JSX
  // attribute name, so the HTMX props are assembled as a plain record
  // and spread. A successful request closes the dialog (the dialog id
  // has hyphens, so named-element access would parse as subtraction).
  const formProps: Record<string, string> = {
    method: 'get',
    'hx-get': '/distributor/cabcon/code',
    'hx-target': '#cabcon-list-wrap',
    'hx-swap': 'outerHTML',
    'hx-push-url': 'true',
    'hx-on::after:request':
      "if (event.detail.ctx.response.status < 400) document.getElementById('cabcon-search-dialog').close()",
  };

  // Reset clears the search and resets the status to `All`, leaving
  // the sort untouched, then submits the cleared state (unlike a
  // native `type="reset"`, which would restore server-rendered
  // defaults instead).
  const resetOnClick =
    "const f = this.form; f.querySelector('#search-cabcon').value = ''; f.querySelectorAll('input[name=\"status\"]').forEach((i) => { i.checked = i.value === 'all'; }); htmx.trigger(f, 'submit');";

  return (
    <>
      <div class="flex flex-row gap-2 place-self-center justify-self-end">
        {/* search and filter */}
        <button
          type="button"
          aria-label="Search and Filter"
          class="btn btn-outline btn-compact tooltip tooltip-top tooltip-end rounded-full"
          data-tip="Search and Filter"
          onclick="document.getElementById('cabcon-search-dialog').showModal()"
        >
          <Icon icon="ph:sliders-horizontal" />
        </button>

        <dialog id="cabcon-search-dialog" class="modal modal-top">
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
                    id="search-cabcon"
                    type="search"
                    name="q"
                    value={query.q}
                    placeholder="Search by Code Month"
                    autofocus
                  />
                </label>
                <span class="text-xs">Search by Code Month</span>
              </fieldset>

              {/* status: radios submit immediately on change */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                <legend class="fieldset-legend">Status</legend>
                <div class="flex flex-col gap-4">
                  {STATUS_OPTIONS.map((option) => (
                    <label class="label cursor-pointer gap-3 py-1 sm:w-[18ch]">
                      <input
                        type="radio"
                        name="status"
                        value={option.value}
                        class="radio radio-sm"
                        checked={query.status === option.value}
                        hx-on:change="htmx.trigger(this.closest('form'), 'submit')"
                      />
                      <span class="label-text text-base text-gray-500">
                        {option.label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* sort */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                <legend class="fieldset-legend">Sort</legend>
                <select
                  id="select-cabcon-sort"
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
                <button
                  type="button"
                  class="btn btn-outline btn-compact"
                  onclick={resetOnClick}
                >
                  Reset
                </button>
                <button type="submit" class="btn btn-neutral btn-compact">
                  Apply
                </button>
              </div>
            </form>
          </div>
        </dialog>

        {/* add cabcon button */}
        <label
          for="drawer-add-cabcon-form"
          class="btn btn-neutral btn-compact tooltip tooltip-top tooltip-end rounded-full"
          data-tip="New Cabcon"
        >
          <Icon icon="ph:barcode" />
        </label>
      </div>
    </>
  );
};
