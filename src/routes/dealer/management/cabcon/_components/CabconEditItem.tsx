import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const CabconEditItem: FC<{ item: Cabcon }> = ({ item }) => {
    return (
        <div class="drawer drawer-end">
            <input
                id={`cabcon-edit-form-${item.id}`}
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for={`cabcon-code-edit-form-${item.id}`}
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />

                <div class="menu bg-base-200 relative min-h-full w-80 p-4">
                    <div class="absolute right-0 w-min">
                        <label
                            for={`cabcon-edit-form-${item.id}`}
                            class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
                        >
                            <Icon icon="ph:x-thin" />
                        </label>
                    </div>

                    <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
                        <legend class="fieldset-legend">
                            Edit Cabcon Code
                        </legend>

                        <label for="cabcon-code-month" class="label">
                            Code Month
                        </label>
                        <input
                            id="cabcon-code-month"
                            type="text"
                            class="input"
                            placeholder="Code Month"
                            value={item.codeMonth}
                        />

                        <label for="cabcon-code-status" class="label">
                            Status
                        </label>
                        <select id="cabcon-code-status" class="select">
                            <option disabled selected>
                                {item.status === true ? 'Open' : 'Closed'}
                            </option>
                            <option value="Open">Open</option>
                            <option value="Closed">Closed</option>
                        </select>

                        <label for="cabcon-code-start-date" class="label">
                            Start Date
                        </label>
                        <input
                            id="cabcon-code-start-date"
                            type="date"
                            class="input"
                        />

                        <label for="cabcon-code-end-date" class="label">
                            End Date
                        </label>
                        <input
                            id="cabcon-code-end-date"
                            type="date"
                            class="input"
                        />

                        <button class="btn btn-neutral mt-4">Submit</button>
                    </fieldset>
                </div>
            </div>
        </div>
    );
};
