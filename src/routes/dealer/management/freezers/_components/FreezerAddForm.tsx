import { Icon } from '@components/Icon';
import {
    freezerBrands,
    freezerCapacities,
    freezerModels,
} from '@lib/config/freezer.config';
import type { FC } from 'hono/jsx';

export const FreezerAddForm: FC = () => {
    return (
        <div class="drawer drawer-end">
            <input
                id="drawer-add-freezer-form"
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for="drawer-add-freezer-form"
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 relative min-h-full w-80 p-4">
                    <div class="absolute right-0 w-min">
                        <label
                            for="drawer-add-freezer-form"
                            class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x" />
                        </label>
                    </div>

                    <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
                        <legend class="fieldset-legend">Add Freezer</legend>

                        <label for="freezer-model" class="label">
                            Model
                        </label>
                        <select id="freezer-model" class="select">
                            <option disabled selected>
                                Select Model
                            </option>
                            {freezerModels.map((m, idx) =>
                                Object.entries(m).map(([key, value]) => (
                                    <option key={`${idx}-${key}`} value={key}>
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
                                Select Capacity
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
                                Select Brand
                            </option>
                            {freezerBrands.map((b, idx) =>
                                Object.entries(b).map(([key, value]) => (
                                    <option key={`${idx}-${key}`} value={key}>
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
                            required
                        />

                        <button class="btn btn-neutral mt-4">Submit</button>
                    </fieldset>
                </div>
            </div>
        </div>
    );
};
