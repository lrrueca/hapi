import { Icon } from '@components/Icon';
import {
    badges,
    brands,
    packaging,
    unitSize,
} from '@lib/config/product.config';
import type { FC } from 'hono/jsx';

export const ProductAddForm: FC = () => {
    return (
        <div class="drawer drawer-end">
            <input
                id="drawer-add-product-form"
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for="drawer-add-product-form"
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 relative min-h-full w-80 p-4">
                    <div class="absolute right-0 w-min">
                        <label
                            for="drawer-add-product-form"
                            class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x" />
                        </label>
                    </div>

                    <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
                        <legend class="fieldset-legend">Add Product</legend>
                        <p class="mb-2 text-xs text-gray-500">
                            Base details, plus the first variation to sell.
                        </p>

                        <label class="label mt-2 cursor-pointer">
                            <input type="checkbox" class="checkbox" />
                            <span class="label-text text-sm text-gray-500">
                                Is Available
                            </span>
                        </label>

                        <div class="divider" />

                        <label for="product-name" class="label">
                            Product Name
                        </label>
                        <input
                            id="product-name"
                            type="text"
                            class="input"
                            placeholder="Name"
                            required
                        />

                        <label for="product-description" class="label">
                            Description
                        </label>
                        <textarea
                            id="product-description"
                            class="textarea"
                            placeholder="Description"
                            required
                        />

                        <label for="product-brand" class="label">
                            Brand
                        </label>
                        <select id="product-brand" class="select">
                            <option disabled selected>
                                Select Brand
                            </option>
                            {brands.map((b) => (
                                <option value={b}>{b}</option>
                            ))}
                        </select>

                        {/* variation-section */}
                        <div class="list-label mt-4">Variation</div>

                        <label for="product-weight" class="label">
                            Weight
                        </label>
                        <input
                            id="product-weight"
                            type="number"
                            class="input"
                            placeholder="Weight"
                            required
                        />

                        <label for="product-weight-unit" class="label">
                            Unit Size
                        </label>
                        <select id="product-weight-unit" class="select">
                            <option disabled selected>
                                Select Unit Size
                            </option>
                            {unitSize.map((us) => (
                                <option value={us}>{us}</option>
                            ))}
                        </select>

                        <label for="product-packaging" class="label">
                            Packaging
                        </label>
                        <select id="product-packaging" class="select">
                            <option disabled selected>
                                Select Packaging
                            </option>
                            {packaging.map((p) => (
                                <option value={p}>{p}</option>
                            ))}
                        </select>

                        <label for="product-price" class="label">
                            Price
                        </label>
                        <input
                            id="product-price"
                            type="number"
                            class="input"
                            placeholder="Price"
                            required
                        />

                        <label for="product-badge" class="label">
                            Badge
                        </label>
                        <select id="product-badge" class="select">
                            <option disabled selected>
                                Select Badge
                            </option>
                            {badges.map((b) => (
                                <option value={b}>{b}</option>
                            ))}
                        </select>

                        <label class="label mt-2 cursor-pointer">
                            <input type="checkbox" class="checkbox" />
                            <span class="label-text text-sm text-gray-500">
                                Is Available
                            </span>
                        </label>

                        <button class="btn btn-neutral mt-4">Submit</button>
                    </fieldset>
                </div>
            </div>
        </div>
    );
};
