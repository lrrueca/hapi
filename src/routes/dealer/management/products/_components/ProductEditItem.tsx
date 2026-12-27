import { Icon } from '@components/Icon';
import {
    badges,
    brands,
    packaging,
    unitSize,
} from '@lib/config/product.config';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const ProductEditItem: FC<{ item: Product }> = ({ item }) => {
    return (
        <div class="drawer drawer-end">
            <input
                id={`product-edit-form-${item.id}`}
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for={`product-edit-form-${item.id}`}
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 flex min-h-full w-80 flex-col gap-2 p-4">
                    <label for={`product-edit-form-${item.id}`} class="ml-auto">
                        <Icon icon="ph:x" />
                    </label>
                    <form>
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                            <legend class="fieldset-legend text-gray-500">
                                Edit Product Details
                            </legend>

                            <label for="product-name" class="label">
                                Product Name
                            </label>
                            <input
                                id="product-name"
                                type="text"
                                class="input"
                                placeholder="Name"
                                value={item.name}
                                required
                            />

                            <label for="product-description" class="label">
                                Description
                            </label>
                            <textarea
                                id="product-description"
                                class="textarea"
                                placeholder="Description"
                                value={item.description}
                                required
                            />

                            <label for="product-brand" class="label">
                                Brand
                            </label>
                            <select id="product-brand" class="select">
                                <option disabled selected>
                                    {_.startCase(item.brand)}
                                </option>
                                {brands.map((b) => (
                                    <option value={b}>{b}</option>
                                ))}
                            </select>

                            {/* variations-section */}
                            <div class="list-label mt-4">
                                Variations ({item.variations.length})
                            </div>

                            {item.variations.map((variation) => (
                                <div class="mb-4 flex flex-col gap-2 border-t border-gray-200 pt-2">
                                    <div class="text-xs text-gray-500">
                                        {`${_.startCase(variation.badge)} \u00b7 ${variation.isAvailable === true ? 'Available' : 'Unavailable'}`}
                                    </div>

                                    <label
                                        for={`product-weight-${variation.id}`}
                                        class="label"
                                    >
                                        Weight
                                    </label>
                                    <input
                                        id={`product-weight-${variation.id}`}
                                        type="number"
                                        class="input"
                                        placeholder="Weight"
                                        value={variation.weight}
                                        required
                                    />

                                    <label
                                        for={`product-weight-unit-${variation.id}`}
                                        class="label"
                                    >
                                        Unit Size
                                    </label>
                                    <select
                                        id={`product-weight-unit-${variation.id}`}
                                        class="select"
                                    >
                                        <option disabled selected>
                                            {variation.weightUnit}
                                        </option>
                                        {unitSize.map((us) => (
                                            <option value={us}>{us}</option>
                                        ))}
                                    </select>

                                    <label
                                        for={`product-packaging-${variation.id}`}
                                        class="label"
                                    >
                                        Packaging
                                    </label>
                                    <select
                                        id={`product-packaging-${variation.id}`}
                                        class="select"
                                    >
                                        <option disabled selected>
                                            {variation.packaging}
                                        </option>
                                        {packaging.map((p) => (
                                            <option value={p}>{p}</option>
                                        ))}
                                    </select>

                                    <label
                                        for={`product-price-${variation.id}`}
                                        class="label"
                                    >
                                        Price
                                    </label>
                                    <input
                                        id={`product-price-${variation.id}`}
                                        type="number"
                                        class="input"
                                        placeholder="Price"
                                        value={variation.price}
                                        required
                                    />

                                    <label
                                        for={`product-badge-${variation.id}`}
                                        class="label"
                                    >
                                        Badge
                                    </label>
                                    <select
                                        id={`product-badge-${variation.id}`}
                                        class="select"
                                    >
                                        <option disabled selected>
                                            {variation.badge}
                                        </option>
                                        {badges.map((b) => (
                                            <option value={b}>{b}</option>
                                        ))}
                                    </select>

                                    <label class="label mt-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            class="checkbox"
                                            checked={variation.isAvailable}
                                        />
                                        <span class="label-text text-sm text-gray-500">
                                            Is Available
                                        </span>
                                    </label>
                                </div>
                            ))}

                            <button class="btn btn-neutral mt-4">Submit</button>
                        </fieldset>
                    </form>
                </div>
            </div>
        </div>
    );
};
