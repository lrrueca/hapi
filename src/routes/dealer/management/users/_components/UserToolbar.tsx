import { Icon } from '@components/Icon';
import { userRole } from '@lib/config/user.config';
import type { FC } from 'hono/jsx';

export const UserToolbar: FC = () => {
    return (
        <>
            <div class="flex flex-row gap-2 place-self-center justify-self-end px-4">
                {/* search */}
                <label class="btn btn-sm btn-outline rounded-full">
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
                                        id="search-user"
                                        type="search"
                                        required
                                        placeholder="Search"
                                        autofocus
                                    />
                                </label>
                                <span class="text-xs">
                                    Search by User ID, Name or Address
                                </span>
                            </fieldset>

                            {/* user role */}
                            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                                <legend class="fieldset-legend">Filter</legend>
                                <select
                                    id="select-user-role"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select User Role
                                    </option>
                                    {userRole.map((ur, idx) =>
                                        Object.entries(ur).map(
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

                {/* add user button */}
                <label
                    for="drawer-add-user-form"
                    class="btn btn-neutral btn-sm rounded-full"
                >
                    <Icon icon="ph:user-plus" />
                </label>
            </div>
        </>
    );
};
