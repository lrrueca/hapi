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

                            <label for="product-weight" class="label">
                                Weight
                            </label>
                            <input
                                id="product-weight"
                                type="number"
                                class="input"
                                placeholder="Weight"
                                value={item.weight}
                                required
                            />

                            <label for="product-weight-unit" class="label">
                                Unit Size
                            </label>
                            <select id="product-weight-unit" class="select">
                                <option disabled selected>
                                    {item.weightUnit}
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
                                    {item.packaging}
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
                                value={item.price}
                                required
                            />

                            <label for="product-badge" class="label">
                                Badge
                            </label>
                            <select id="product-badge" class="select">
                                <option disabled selected>
                                    {item.badge}
                                </option>
                                {badges.map((b) => (
                                    <option value={b}>{b}</option>
                                ))}
                            </select>

                            <label class="label mt-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    class="checkbox"
                                    checked={item.isAvailable}
                                />
                                <span class="label-text text-sm text-gray-500">
                                    Is Available
                                </span>
                            </label>

                            <button class="btn btn-neutral mt-4">Submit</button>
                        </fieldset>
                    </form>
                </div>
            </div>
        </div>
    );
};
