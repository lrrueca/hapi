import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { SubjectForPulloutWithAccounts } from '../subjectForPullout.handler';
import { deploymentStatus } from '@lib/config/deployment.config';

export const SubjectForPulloutEditItem: FC<{ item: SubjectForPulloutWithAccounts }> = ({
    item,
}) => {
    const { pullout, origin, destination, freezers } = item;

    return (
        <div class="drawer drawer-end">
            <input
                id={`subject-for-pullout-edit-form-${pullout.id}`}
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for={`subject-for-pullout-edit-form-${pullout.id}`}
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 min-h-full w-80 p-4 flex flex-col gap-2">
                    <label for={`subject-for-pullout-edit-form-${pullout.id}`} class="ml-auto">
                        <Icon icon="ph:x" />
                    </label>
                    <form>
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                            <legend class="fieldset-legend text-gray-500">
                                Edit SubjectForPullout Details
                            </legend>

                            <label for={`subject-for-pullout-date-${pullout.id}`} class="label">
                                SubjectForPullout Date
                            </label>
                            <input
                                id={`subject-for-pullout-date-${pullout.id}`}
                                type="text"
                                class="input"
                                placeholder="SubjectForPullout Date"
                                value={String(pullout.deploymentDate)}
                            />

                            <label for={`pullout-origin-${pullout.id}`} class="label">
                                Origin
                            </label>
                            <input
                                id={`pullout-origin-${pullout.id}`}
                                type="text"
                                class="input"
                                placeholder="Origin"
                                value={origin?.name}
                            />

                            <label
                                for={`subject-for-pullout-status-${pullout.id}`}
                                class="label"
                            >
                                Status
                            </label>
                            <select
                                id={`subject-for-pullout-status-${pullout.id}`}
                                class="select"
                            >
                                <option disabled selected>
                                    {_.startCase(pullout.status)}
                                </option>
                                {Object.entries(deploymentStatus[0]).map(
                                    ([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ),
                                )}
                            </select>

                            <label
                                for={`pullout-destination-${pullout.id}`}
                                class="label"
                            >
                                Destination
                            </label>
                            <input
                                id={`pullout-destination-${pullout.id}`}
                                type="text"
                                class="input"
                                placeholder="Destination"
                                value={destination?.name}
                            />

                            {/* freezers to add or delete section */}
                            <div class="flex flex-col gap-4 p-4 mt-4 bg-gray-100 rounded">
                                <div class="flex flex-row items-center">
                                    <span class="text-base">
                                        Freezers: {`${freezers.length} Total`}
                                    </span>
                                    <span class="ml-auto">
                                        <button class="btn btn-neutral text-xs btn-compact">Add</button>
                                    </span>
                                </div>
                                {freezers.map((freezer, idx) => (
                                    <div
                                        key={freezer.id}
                                        class="flex flex-col gap-1 p-2 border border-gray-200 bg-base-100 rounded"
                                    >
                                        <span class="text-xs">{freezer.barcode}</span>
                                        <span class="text-lg text-balance">
                                            {`${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
                                        </span>
                                        <span class="text-xs">
                                            {`${freezer.capacity}${freezer.unit}`} &middot;{' '}
                                            {`${freezer.yearModel}`}
                                        </span>
                                        <span class="py-1 flex">
                                            <button class="btn border-gray-200 text-xs p-1 px-2 ml-auto">
                                                <Icon icon="ph:eraser" width="18" />
                                            </button>
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <button class="btn btn-neutral mt-4">Submit</button>
                        </fieldset>
                    </form>
                </div>
            </div>
        </div>
    );
};
