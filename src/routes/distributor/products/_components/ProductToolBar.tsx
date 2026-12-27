import { Icon } from '@components/Icon';
import {
    badges,
    brands,
    packaging,
    unitSize,
} from '@lib/config/product.config';
import type { FC } from 'hono/jsx';

export const ProductToolBar: FC = () => {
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
                                        id="search-product"
                                        type="search"
                                        required
                                        placeholder="Search"
                                        autofocus
                                    />
                                </label>
                                <span class="text-xs">
                                    Search by Product ID, Name or Brand
                                </span>
                            </fieldset>

                            {/* filters */}
                            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                                <legend class="fieldset-legend">Filter</legend>

                                <label class="label">Brand</label>
                                <select
                                    id="select-product-brand"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select Brand
                                    </option>
                                    {brands.map((b) => (
                                        <option value={b}>{b}</option>
                                    ))}
                                </select>

                                <label class="label">Unit Size</label>
                                <select
                                    id="select-product-unit-size"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select Unit Size
                                    </option>
                                    {unitSize.map((us) => (
                                        <option value={us}>{us}</option>
                                    ))}
                                </select>

                                <label class="label">Packaging</label>
                                <select
                                    id="select-product-packaging"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select Packaging
                                    </option>
                                    {packaging.map((p) => (
                                        <option value={p}>{p}</option>
                                    ))}
                                </select>

                                <label class="label">Badge</label>
                                <select
                                    id="select-product-badge"
                                    class="select select-bordered w-full"
                                >
                                    <option disabled selected>
                                        Select Badge
                                    </option>
                                    {badges.map((b) => (
                                        <option value={b}>{b}</option>
                                    ))}
                                </select>

                                <label class="label cursor-pointer gap-2">
                                    <input type="checkbox" class="checkbox" />
                                    <span class="label-text text-sm text-gray-800">
                                        Is Available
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

                {/* add product button */}
                <label
                    for="drawer-add-product-form"
                    class="btn btn-neutral btn-sm md:btn-md rounded-full"
                >
                    <span class="text-gray-100">New Product</span>
                </label>
            </div>
        </>
    );
};
