import { Icon } from '@components/Icon';
import {
    freezerBrands,
    freezerCapacities,
    freezerModels,
} from '@lib/config/freezer.config';
import type { FC } from 'hono/jsx';

export const FreezerToolbar: FC = () => {
    return (
        <>
            <div class="flex flex-row gap-2 place-self-center justify-self-end px-4">
                <label class="btn btn-sm btn-outline rounded-full">
                    <button>
                        <Icon icon="ph:calendar-blank" />
                    </button>
                </label>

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
                                        id="search-freezer"
                                        type="search"
                                        required
                                        placeholder="Search"
                                        autofocus
                                    />
                                </label>
                                <span class="text-xs">
                                    Search by Freezer ID or Barcode
                                </span>
                            </fieldset>

                            {/* account type */}
                            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                                <legend class="fieldset-legend">Filter</legend>
                                <select
                                    id="select-freezer-model"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select Model
                                    </option>
                                    {freezerModels.map((m, idx) =>
                                        Object.entries(m).map(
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

                                <label for="freezer-capacity" class="label">
                                    Capacity
                                </label>
                                <select
                                    id="freezer-capacity"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select Capacity
                                    </option>
                                    {freezerCapacities.map((c, idx) => (
                                        <option key={`${idx}-${c}`}>{c}</option>
                                    ))}
                                </select>

                                <label for="freezer-brand" class="label">
                                    Brand
                                </label>
                                <select
                                    id="freezer-brand"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select Brand
                                    </option>
                                    {freezerBrands.map((b, idx) =>
                                        Object.entries(b).map(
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

                                <label for="freezer-year-model" class="label">
                                    Year Model
                                </label>
                                <input
                                    id="freezer-year-model"
                                    type="number"
                                    class="input w-full"
                                    placeholder="Year Model"
                                    required
                                />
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
                    for="drawer-add-freezer-form"
                    class="btn btn-neutral btn-sm rounded-full"
                >
                    <Icon icon="ph:user-circle-plus" />
                </label>
            </div>
        </>
    );
};
