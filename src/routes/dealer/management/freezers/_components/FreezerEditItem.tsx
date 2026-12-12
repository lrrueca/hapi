import { Icon } from '@components/Icon';
import {
    freezerBrands,
    freezerCapacities,
    freezerModels,
} from '@lib/config/freezer.config';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const FreezerEditItem: FC<{ item: Freezer }> = ({ item }) => {
    return (
        <div class="drawer drawer-end">
            <input
                id={`freezer-edit-form-${item.id}`}
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for={`freezer-edit-form-${item.id}`}
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 flex min-h-full w-80 flex-col gap-2 p-4">
                    <label for={`freezer-edit-form-${item.id}`} class="ml-auto">
                        <Icon icon="ph:x" />
                    </label>
                    <form>
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                            <legend class="fieldset-legend text-gray-500">
                                Edit Freezer Details
                            </legend>

                            <label for="freezer-model" class="label">
                                Model
                            </label>
                            <select id="freezer-model" class="select">
                                <option disabled selected>
                                    {_.startCase(item.model)}
                                </option>
                                {freezerModels.map((m, idx) =>
                                    Object.entries(m).map(([key, value]) => (
                                        <option
                                            key={`${idx}-${key}`}
                                            value={key}
                                        >
                                            {value}
                                        </option>
                                    )),
                                )}
                            </select>

                            <label for="freezer-capacity" class="label">
                                Capacity
                            </label>
                            <select id="freezer-capacity" class="select">
                                <option disabled selected>
                                    {item.capacity}
                                </option>
                                {freezerCapacities.map((c, idx) => (
                                    <option key={`${idx}-${c}`}>{c}</option>
                                ))}
                            </select>

                            <label for="freezer-brand" class="label">
                                Brand
                            </label>
                            <select id="freezer-brand" class="select">
                                <option disabled selected>
                                    {item.brand}
                                </option>
                                {freezerBrands.map((b, idx) =>
                                    Object.entries(b).map(([key, value]) => (
                                        <option
                                            key={`${idx}-${key}`}
                                            value={key}
                                        >
                                            {value}
                                        </option>
                                    )),
                                )}
                            </select>

                            <label for="freezer-year-model" class="label">
                                Year Model
                            </label>
                            <input
                                id="freezer-year-model"
                                type="number"
                                class="input"
                                placeholder="Year Model"
                                value={item.yearModel}
                                required
                            />

                            <label for="freezer-barcode" class="label">
                                Barcode
                            </label>
                            <input
                                id="freezer-barcode"
                                type="text"
                                class="input"
                                placeholder="Barcode"
                                value={item.barcode}
                                required
                            />

                            <button class="btn btn-neutral mt-4">Submit</button>
                        </fieldset>
                    </form>
                </div>
            </div>
        </div>
    );
};
