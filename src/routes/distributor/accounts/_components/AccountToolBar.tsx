import { Icon } from '@components/Icon';
import { accountType } from '@lib/config/account.config';
import type { FC } from 'hono/jsx';
import type { AccountListQuery } from '../accounts.handler';

/**
 * Account list toolbar: search, multi-select filters (account type + active),
 * sort control, and the "New Account" action.
 *
 * The filter form GETs the account list page so filtering / sorting is
 * handled server-side and the list re-renders. Current filter / sort state is
 * echoed back into the controls so the UI reflects what is applied.
 */
export const AccountToolbar: FC<{ filters: AccountListQuery }> = ({
  filters,
}) => {
  const selectedTypes = filters.types ?? [];
  // `type=all` is an explicit "no type filter" state (sent by Reset): the
  // server whitelists real types, so it drops out of the query. When no
  // type param is present at all, default the UI to 'dealer' selected.
  const typeAll = selectedTypes.includes('all');
  const effectiveSelectedTypes = typeAll
    ? []
    : selectedTypes.length === 0
      ? ['dealer']
      : selectedTypes;

  // Type checkboxes are mutually exclusive with "All" but apply only on
  // Apply (no immediate submit, unlike the status radios). Checking a
  // specific type clears All; unchecking the last specific type restores
  // All, so the selection can never be empty.
  const typeAllOnChange =
    "if (this.checked) { this.form.querySelectorAll('input[name=\"type\"]').forEach((i) => { if (i !== this) i.checked = false; }); } else { const any = [...this.form.querySelectorAll('input[name=\"type\"]')].some((i) => i !== this && i.checked); if (!any) this.form.querySelector('input[name=\"type\"][value=\"dealer\"]').checked = true; }";
  const typeSpecificOnChange =
    "if (this.checked) { this.form.querySelector('input[name=\"type\"][value=\"all\"]').checked = false; } else { const any = [...this.form.querySelectorAll('input[name=\"type\"]')].some((i) => i.value !== 'all' && i.checked); if (!any) this.form.querySelector('input[name=\"type\"][value=\"all\"]').checked = true; }";

  // Reset restores the dialog's defaults without touching the sort:
  // search empty, account type = All, status = All, then submit so the
  // URL and server-rendered state stay in sync.
  const resetOnClick =
    "const f = this.form; f.querySelector('#search-account').value = ''; f.querySelectorAll('input[name=\"type\"]').forEach((i) => { i.checked = i.value === 'all'; }); f.querySelectorAll('input[name=\"isActive\"]').forEach((i) => { i.checked = i.value === ''; }); f.submit();";
  const isActive = filters.isActive;
  const sort = filters.sort ?? 'createdAt';
  const direction = filters.direction ?? 'desc';

  // Single sort select, mirroring the users toolbar: each option encodes
  // `column:direction` so one control carries the whole ordering.
  const SORT_OPTIONS = [
    { value: 'createdAt:desc', label: 'Newest first' },
    { value: 'createdAt:asc', label: 'Oldest first' },
    { value: 'name:asc', label: 'Account A–Z' },
    { value: 'name:desc', label: 'Account Z–A' },
  ];

  // Account types available as filters (the distributor's child tiers).
  const filterableTypes = accountType.filter((at) =>
    Object.keys(at).some((key) => key !== 'distributor'),
  );

  return (
    <>
      <div class="flex flex-row gap-2 place-self-center justify-self-end">
        <button
          type="button"
          onclick="accounts_filter.showModal()"
          class="btn btn-outline btn-compact border-base-content tooltip tooltip-top tooltip-end rounded-full"
          aria-label="Filter accounts"
          data-tip="Search and Filter"
        >
          <Icon icon="ph:sliders-horizontal" />
        </button>

        {/* filter modal */}
        <dialog id="accounts_filter" class="modal modal-top">
          <div class="modal-box rounded-b-box mx-auto flex w-[clamp(320px,100%,600px)] max-w-[calc(100vw-2rem)] flex-col gap-6 p-6">
            <div class="modal-action mt-0">
              <form method="dialog">
                {/* Icon-only close control; `aria-label` gives it a name. */}
                <button class="btn btn-sm btn-ghost" aria-label="Close filter">
                  <Icon icon="ph:x" />
                </button>
              </form>
            </div>

            {/* The form GETs the accounts list so filtering / sorting is
                handled server-side and the list re-renders. */}
            <form
              action="/distributor/accounts"
              method="get"
              class="flex flex-col gap-6"
            >
              {/* search */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                <legend class="fieldset-legend">
                  Search
                </legend>
                <label class="input mx-auto w-full">
                  <Icon icon="ph:magnifying-glass" />
                  <input
                    id="search-account"
                    type="search"
                    name="q"
                    placeholder="Search"
                    value={filters.search ?? ''}
                  />
                </label>
                <span class="text-xs">
                  Search by Account Name, Address, or Phone
                </span>
              </fieldset>

              {/* filters */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-5 border p-5">
                <legend class="fieldset-legend">
                  Filter
                </legend>

                {/* account type (checkboxes for mobile-friendly multi-select)
                    and status (radios) both stack vertically on mobile
                    (320px) for touch-friendly spacing, then lay out inline
                    from the `sm` breakpoint upward.

                    Inline labels carry a fixed `sm:w-[18ch]` so the two rows
                    form a grid instead of a zig-zag: without it each label
                    shrink-wraps its own text, so "Hapistore" and "Idle"
                    never share a column. 18ch is the measured fit for the
                    widest option ("Direct Store") across the fluid
                    `--text-base` clamp (15px → 16px), where 1ch ≈ 7.5-8px;
                    narrower values clip the text, and 18ch leaves slack. */}
                {/* A group heading, not a field label: it introduces the set of
                    checkboxes below rather than naming one control. Rendered as
                    a <fieldset>/<legend> to match the Status group below it —
                    a bare <label> with no `for` and no wrapped control is what
                    makes Chrome report "label not associated with a form field". */}
                <fieldset class="fieldset border-none p-0">
                  <legend class="label">
                    <span class="label-text text-sm text-gray-500 font-semibold">
                      Account Type
                    </span>
                  </legend>
                  <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-2 mt-2">
                    <label class="label cursor-pointer gap-3 py-1 sm:w-[18ch]">
                      <input
                        type="checkbox"
                        name="type"
                        value="all"
                        class="checkbox checkbox-sm"
                        checked={typeAll}
                        onchange={typeAllOnChange}
                      />
                      <span class="label-text text-base text-gray-500">
                        All
                      </span>
                    </label>
                    {filterableTypes.map((at) =>
                      Object.entries(at).map(([key, value]) => (
                        <label
                          key={key}
                          class="label cursor-pointer gap-3 py-1 sm:w-[18ch]"
                        >
                          <input
                            type="checkbox"
                            name="type"
                            value={key}
                            class="checkbox checkbox-sm"
                            checked={effectiveSelectedTypes.includes(key)}
                            onchange={typeSpecificOnChange}
                          />
                          <span class="label-text text-base text-gray-500">
                            {value}
                          </span>
                        </label>
                      )),
                    )}
                  </div>
                </fieldset>

                {/* active flag (mutually exclusive radios).
                    Both inputs share `name="isActive"` and send
                    `value="true"` / `value="false"`. Radios were
                    previously two checkboxes, which let both be
                    checked at once: the browser then submits
                    `isActive=true&isActive=false`, Hono parses
                    that as an array, and the handler's
                    tri-state read collapsed it to a wrong
                    answer. Radios cannot both be checked, and a
                    third "reset" radio clears the filter. */}
                <fieldset class="fieldset border-none p-0">
                  <legend class="label border-t border-gray-200 w-full">
                    <span class="label-text text-sm text-gray-500 font-semibold">
                      Status
                    </span>
                  </legend>
                  <div class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-2 mt-2">
                    <label class="label cursor-pointer gap-3 py-1 sm:w-[18ch]">
                      <input
                        type="radio"
                        name="isActive"
                        value=""
                        class="radio radio-sm"
                        checked={isActive === undefined}
                        onchange="this.form.submit()"
                      />
                      <span class="label-text text-base text-gray-500">
                        All
                      </span>
                    </label>
                    <label class="label cursor-pointer gap-3 py-1 sm:w-[18ch]">
                      <input
                        type="radio"
                        name="isActive"
                        value="true"
                        class="radio radio-sm"
                        checked={isActive === true}
                        onchange="this.form.submit()"
                      />
                      <span class="label-text text-base text-gray-500">
                        Active
                      </span>
                    </label>
                    <label class="label cursor-pointer gap-3 py-1 sm:w-[18ch]">
                      <input
                        type="radio"
                        name="isActive"
                        value="false"
                        class="radio radio-sm"
                        checked={isActive === false}
                        onchange="this.form.submit()"
                      />
                      <span class="label-text text-base text-gray-500">
                        Idle
                      </span>
                    </label>
                  </div>
                </fieldset>
              </fieldset>

              {/* sort */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                <legend class="fieldset-legend">
                  Sort
                </legend>
                <select
                  id="select-sort"
                  name="sort"
                  class="select select-bordered w-full"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option
                      value={option.value}
                      selected={option.value === `${sort}:${direction}`}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </fieldset>

              <div class="mt-4 flex justify-end gap-2">
                <button type="button" class="btn btn-outline btn-compact"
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

        {/* add account button */}
        <label
          for="drawer-add-account-form"
          class="btn btn-neutral btn-compact rounded-full"
        >
          <span
            class="tooltip tooltip-top tooltip-end text-gray-100"
            data-tip="New Account"
          >
            <Icon icon="ph:address-book-tabs"></Icon>
          </span>
        </label>
      </div>
    </>
  );
};
