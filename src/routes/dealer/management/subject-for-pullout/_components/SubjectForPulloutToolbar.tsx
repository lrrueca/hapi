import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import {
    pulloutDestinationStatusOptions,
    pulloutOriginStatusOptions,
} from '@lib/config/pullout.config';

export const SubjectForPulloutToolbar: FC = () => {
    return (
        <>
            <div class="flex flex-row gap-2 place-self-center justify-self-end px-4">
                {/* filter */}
                <label class="btn btn-sm btn-outline rounded-full">
                    <button onclick="subject-for-pullout_filter.showModal()">
                        <Icon icon="ph:sliders-horizontal" />
                    </button>
                </label>

                {/* filter modal */}
                <dialog id="subject-for-pullout_filter" class="modal modal-top">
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
                                        id="search-subject-for-pullout"
                                        type="search"
                                        required
                                        placeholder="Search"
                                        autofocus
                                    />
                                </label>
                                <span class="text-xs">
                                    Search by SubjectForPullout ID, Origin or
                                    Destination
                                </span>
                            </fieldset>

                            {/* status filter */}
                            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                                <legend class="fieldset-legend">Filter</legend>

                                <label for="select-origin-status" class="label">
                                    Origin Status
                                </label>
                                <select
                                    id="select-origin-status"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select Origin Status
                                    </option>
                                    {Object.entries(
                                        pulloutOriginStatusOptions[0],
                                    ).map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </select>

                                <label
                                    for="select-destination-status"
                                    class="label"
                                >
                                    Destination Status
                                </label>
                                <select
                                    id="select-destination-status"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select Destination Status
                                    </option>
                                    {Object.entries(
                                        pulloutDestinationStatusOptions[0],
                                    ).map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </select>

                                <label class="label cursor-pointer gap-2">
                                    <input type="checkbox" class="checkbox" />
                                    <span class="label-text text-sm text-gray-800">
                                        Include Deleted
                                    </span>
                                </label>
                            </fieldset>

                            <div class="mt-4 flex justify-end gap-2">
                                <button
                                    type="button"
                                    class="btn btn-ghost"
                                    onclick="subject-for-pullout_filter.close()"
                                >
                                    Cancel
                                </button>
                                <button type="submit" class="btn btn-neutral">
                                    Apply
                                </button>
                            </div>
                        </form>
                    </div>
                </dialog>

                {/* new pullout button */}
                <label
                    for="drawer-add-subject-for-pullout-form"
                    class="btn btn-neutral btn-sm rounded-full"
                >
                    New SubjectForPullout
                </label>
            </div>
        </>
    );
};
