import { Icon } from '@components/Icon';
import { accountType } from '@lib/config/account.config';
import type { FC } from 'hono/jsx';

export const AccountToolbar: FC = () => {
    return (
        <>
            <div class="flex flex-row gap-2 place-self-center justify-self-end px-4">
                {/* search */}
                <label class="btn btn-sm btn-outline md:btn-md rounded-full">
                    <button onclick="top_drawer.showModal()">
                        <Icon icon="ph:sliders-horizontal" />
                    </button>
                </label>

                {/* search modal */}
                <dialog id="top_drawer" class="modal modal-top">
                    <div class="modal-box rounded-b-box mx-auto flex w-[clamp(320px,100%,600px)] max-w-none flex-col gap-4">
                        <div class="modal-action mt-0">
                            <form method="dialog">
                                <button class="btn btn-sm btn-ghost">
                                    <Icon icon="ph:x" />
                                </button>
                            </form>
                        </div>

                        <form action="" class="flex flex-col gap-4">
                            {/* search */}
                            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                                <legend class="fieldset-legend">Search</legend>
                                <label class="input mx-auto w-full">
                                    <Icon icon="ph:magnifying-glass" />
                                    <input
                                        id="search-account"
                                        type="search"
                                        required
                                        placeholder="Search"
                                        autofocus
                                    />
                                </label>
                                <span class="text-xs">
                                    Search by Account ID, Name or Address
                                </span>
                            </fieldset>

                            {/* account type */}
                            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                                <legend class="fieldset-legend">Filter</legend>
                                <select
                                    id="select-account-type"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select Account Type
                                    </option>
                                    {accountType.map((at, idx) =>
                                        Object.entries(at).map(
                                            ([key, value]) => (
                                                <option
                                                    key={`${idx}-${key}`}
                                                    value={key}
                                                >
                                                    {value}
                                                </option>
                                            ),
                                        ),
                                    )}
                                </select>

                                <label class="label cursor-pointer gap-2">
                                    <input type="checkbox" class="checkbox" />
                                    <span class="label-text text-sm text-gray-800">
                                        Is Active
                                    </span>
                                </label>
                            </fieldset>

                            <div class="mt-4 flex justify-end gap-2">
                                <button
                                    type="button"
                                    class="btn btn-ghost btn-compact"
                                    onclick="top_drawer.close()"
                                >
                                    Cancel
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
                    class="btn btn-neutral btn-sm md:btn-md rounded-full"
                >
                    <span class="text-gray-100">New Account</span>
                </label>
            </div>
        </>
    );
};
