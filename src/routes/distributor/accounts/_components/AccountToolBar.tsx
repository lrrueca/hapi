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
    const isActive = filters.isActive;
    const sort = filters.sort ?? 'createdAt';
    const direction = filters.direction ?? 'desc';

    // Account types available as filters (the distributor's child tiers).
    const filterableTypes = accountType.filter((at) =>
        Object.keys(at).some((key) => key !== 'distributor'),
    );

    return (
        <>
            <div class="flex flex-row gap-2 place-self-center justify-self-end px-4">
                {/* filter button */}
                <button
                    type="button"
                    onclick="accounts_filter.showModal()"
                    class="btn btn-sm btn-outline md:btn-md rounded-full"
                >
                    <Icon icon="ph:sliders-horizontal" />
                </button>

                {/* filter modal */}
                <dialog id="accounts_filter" class="modal modal-top">
                    <div class="modal-box rounded-b-box mx-auto flex w-[clamp(320px,100%,600px)] max-w-[calc(100vw-2rem)] flex-col gap-4">
                        <div class="modal-action mt-0">
                            <form method="dialog">
                                <button class="btn btn-sm btn-ghost">
                                    <Icon icon="ph:x" />
                                </button>
                            </form>
                        </div>

                        {/* The form GETs the accounts list so filtering / sorting is
                handled server-side and the list re-renders. */}
                        <form
                            action="/distributor/accounts"
                            method="get"
                            class="flex flex-col gap-4"
                        >
                            {/* search */}
                            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                                <legend class="fieldset-legend">Search</legend>
                                <label class="input mx-auto w-full">
                                    <Icon icon="ph:magnifying-glass" />
                                    <input
                                        id="search-account"
                                        type="search"
                                        name="q"
                                        placeholder="Search"
                                    />
                                </label>
                                <span class="text-xs">
                                    Search by Name, Address, or Phone
                                </span>
                            </fieldset>

                            {/* filters */}
                            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                                <legend class="fieldset-legend">Filter</legend>

                                {/* account type (checkboxes for mobile-friendly multi-select) */}
                                <label class="label">Account Type</label>
                                <div class="flex flex-wrap gap-2">
                                    {filterableTypes.map((at) =>
                                        Object.entries(at).map(
                                            ([key, value]) => (
                                                <label
                                                    key={key}
                                                    class="label cursor-pointer gap-2"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        name="type"
                                                        value={key}
                                                        class="checkbox checkbox-sm"
                                                        checked={selectedTypes.includes(
                                                            key,
                                                        )}
                                                    />
                                                    <span class="label-text text-sm">
                                                        {value}
                                                    </span>
                                                </label>
                                            ),
                                        ),
                                    )}
                                </div>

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
                                    <legend class="label">Status</legend>
                                    <label class="label cursor-pointer gap-2">
                                        <input
                                            type="radio"
                                            name="isActive"
                                            value="true"
                                            class="radio radio-sm"
                                            checked={isActive === true}
                                            onchange="this.form.submit()"
                                        />
                                        <span class="label-text text-sm text-gray-800">
                                            Active only
                                        </span>
                                    </label>
                                    <label class="label cursor-pointer gap-2">
                                        <input
                                            type="radio"
                                            name="isActive"
                                            value="false"
                                            class="radio radio-sm"
                                            checked={isActive === false}
                                            onchange="this.form.submit()"
                                        />
                                        <span class="label-text text-sm text-gray-800">
                                            Idle only
                                        </span>
                                    </label>
                                    <label class="label cursor-pointer gap-2">
                                        <input
                                            type="radio"
                                            name="isActive"
                                            value=""
                                            class="radio radio-sm"
                                            checked={isActive === undefined}
                                            onchange="this.form.submit()"
                                        />
                                        <span class="label-text text-sm text-gray-800">
                                            All
                                        </span>
                                    </label>
                                </fieldset>
                            </fieldset>

                            {/* sort */}
                            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                                <legend class="fieldset-legend">Sort By</legend>
                                <div class="flex flex-col gap-2 sm:flex-row">
                                    <select
                                        id="select-sort-column"
                                        name="sort"
                                        class="select select-bordered w-full"
                                    >
                                        <option
                                            value="createdAt"
                                            selected={sort === 'createdAt'}
                                        >
                                            Created At
                                        </option>
                                        <option
                                            value="updatedAt"
                                            selected={sort === 'updatedAt'}
                                        >
                                            Updated At
                                        </option>
                                        <option
                                            value="name"
                                            selected={sort === 'name'}
                                        >
                                            Name
                                        </option>
                                    </select>
                                    <select
                                        id="select-sort-direction"
                                        name="dir"
                                        class="select select-bordered"
                                    >
                                        <option
                                            value="desc"
                                            selected={direction === 'desc'}
                                        >
                                            Desc
                                        </option>
                                        <option
                                            value="asc"
                                            selected={direction === 'asc'}
                                        >
                                            Asc
                                        </option>
                                    </select>
                                </div>
                            </fieldset>

                            <div class="mt-4 flex justify-end gap-2">
                                <a
                                    href="/distributor/accounts"
                                    class="btn btn-ghost"
                                    onclick="accounts_filter.close()"
                                >
                                    Clear
                                </a>
                                <button type="submit" class="btn btn-neutral">
                                    Apply
                                </button>
                            </div>
                        </form>
                    </div>
                </dialog>

                {/* add account button */}
                <label
                    for="drawer-add-account-form"
                    class="btn btn-neutral btn-sm md:btn-md rounded-full"
                >
                    <span class="text-gray-100">New Account</span>
                </label>
            </div>
        </>
    );
};
