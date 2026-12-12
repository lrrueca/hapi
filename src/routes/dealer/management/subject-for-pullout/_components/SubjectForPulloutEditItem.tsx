import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { SubjectForPulloutWithAccounts } from '../subjectForPullout.handler';
import {
    pulloutDestinationStatusOptions,
    pulloutOriginStatusOptions,
} from '@lib/config/pullout.config';

export const SubjectForPulloutEditItem: FC<{
    item: SubjectForPulloutWithAccounts;
}> = ({ item }) => {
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
                <div class="menu bg-base-200 flex min-h-full w-80 flex-col gap-2 p-4">
                    <label
                        for={`subject-for-pullout-edit-form-${pullout.id}`}
                        class="ml-auto"
                    >
                        <Icon icon="ph:x" />
                    </label>
                    <form>
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                            <legend class="fieldset-legend text-gray-500">
                                Edit SubjectForPullout Details
                            </legend>

                            <label
                                for={`subject-for-pullout-date-${pullout.id}`}
                                class="label"
                            >
                                SubjectForPullout Date
                            </label>
                            <input
                                id={`subject-for-pullout-date-${pullout.id}`}
                                type="text"
                                class="input"
                                placeholder="SubjectForPullout Date"
                                value={String(pullout.pulloutDate)}
                            />

                            <label
                                for={`pullout-origin-${pullout.id}`}
                                class="label"
                            >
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
                                for={`subject-for-pullout-origin-status-${pullout.id}`}
                                class="label"
                            >
                                Origin Status
                            </label>
                            <select
                                id={`subject-for-pullout-origin-status-${pullout.id}`}
                                class="select"
                            >
                                <option disabled selected>
                                    {_.startCase(pullout.originStatus)}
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

                            <label
                                for={`subject-for-pullout-destination-status-${pullout.id}`}
                                class="label"
                            >
                                Destination Status
                            </label>
                            <select
                                id={`subject-for-pullout-destination-status-${pullout.id}`}
                                class="select"
                            >
                                <option disabled selected>
                                    {_.startCase(pullout.destinationStatus)}
                                </option>
                                {Object.entries(
                                    pulloutDestinationStatusOptions[0],
                                ).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>

                            {/* freezers to add or delete section */}
                            <div class="mt-4 flex flex-col gap-4 rounded bg-gray-100 p-4">
                                <div class="flex flex-row items-center">
                                    <span class="text-base">
                                        Freezers: {`${freezers.length} Total`}
                                    </span>
                                    <span class="ml-auto">
                                        <button class="btn btn-neutral text-xs">
                                            Add
                                        </button>
                                    </span>
                                </div>
                                {freezers.map((freezer, idx) => (
                                    <div
                                        key={freezer.id}
                                        class="bg-base-100 flex flex-col gap-1 rounded border border-gray-200 p-2"
                                    >
                                        <span class="text-xs">
                                            {freezer.barcode}
                                        </span>
                                        <span class="text-lg text-balance">
                                            {`${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
                                        </span>
                                        <span class="text-xs">
                                            {`${freezer.capacity}${freezer.unit}`}{' '}
                                            &middot; {`${freezer.yearModel}`}
                                        </span>
                                        <span class="flex py-1">
                                            <button class="btn ml-auto border-gray-200 p-1 px-2 text-xs">
                                                <Icon
                                                    icon="ph:eraser"
                                                    width="18"
                                                />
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
