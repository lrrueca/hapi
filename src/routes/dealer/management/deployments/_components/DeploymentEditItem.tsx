import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { DeploymentWithAccounts } from '../deployments.handler';
import {
    deploymentStatus,
} from '@lib/config/deployment.config';

export const DeploymentEditItem: FC<{ item: DeploymentWithAccounts }> = ({
    item,
}) => {
    const { deployment, origin, destination, items, receivedCount } = item;

    return (
        <div class="drawer drawer-end">
            <input
                id={`deployment-edit-form-${deployment.id}`}
                type="checkbox"
                class="drawer-toggle"
            />
            <div class="drawer-side">
                <label
                    for={`deployment-edit-form-${deployment.id}`}
                    aria-label="close sidebar"
                    class="drawer-overlay"
                />
                <div class="menu bg-base-200 flex min-h-full w-80 flex-col gap-2 p-4">
                    <label
                        for={`deployment-edit-form-${deployment.id}`}
                        class="ml-auto"
                    >
                        <Icon icon="ph:x" />
                    </label>
                    <form>
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                            <legend class="fieldset-legend text-gray-500">
                                Edit Deployment Details
                            </legend>

                            <label
                                for={`deployment-date-${deployment.id}`}
                                class="label"
                            >
                                Deployment Date
                            </label>
                            <input
                                id={`deployment-date-${deployment.id}`}
                                type="text"
                                class="input"
                                placeholder="Deployment Date"
                                value={String(deployment.deploymentDate)}
                            />

                            <label
                                for={`deployment-origin-${deployment.id}`}
                                class="label"
                            >
                                Origin
                            </label>
                            <input
                                id={`deployment-origin-${deployment.id}`}
                                type="text"
                                class="input"
                                placeholder="Origin"
                                value={origin?.name}
                            />

                            <label
                                for={`deployment-status-${deployment.id}`}
                                class="label"
                            >
                                Status
                            </label>
                            <select
                                id={`deployment-status-${deployment.id}`}
                                class="select"
                            >
                                <option disabled selected>
                                    {_.startCase(deployment.status)}
                                </option>
                                {Object.entries(
                                    deploymentStatus[0],
                                ).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>

                            <label
                                for={`deployment-destination-${deployment.id}`}
                                class="label"
                            >
                                Destination
                            </label>
                            <input
                                id={`deployment-destination-${deployment.id}`}
                                type="text"
                                class="input"
                                placeholder="Destination"
                                value={destination?.name}
                            />

                            {/* freezers to add or delete section */}
                            <div class="mt-4 flex flex-col gap-4 rounded bg-gray-100 p-4">
                                <div class="flex flex-row items-center">
                                    <span class="text-base">
                                        Freezers: {`${receivedCount} / ${items.length} received`}
                                    </span>
                                    <span class="ml-auto">
                                        <button class="btn btn-neutral text-xs btn-compact">
                                            Add
                                        </button>
                                    </span>
                                </div>
                                {items.map((item) => (
                                    <div
                                        key={item.id}
                                        class="bg-base-100 flex flex-col gap-1 rounded border border-gray-200 p-2"
                                    >
                                        <span class="text-xs">
                                            {item.freezer.barcode}
                                        </span>
                                        <span class="text-lg text-balance">
                                            {`${_.startCase(item.freezer.brand)} - ${_.startCase(item.freezer.model)}`}
                                        </span>
                                        <span class="text-xs">
                                            {`${item.freezer.capacity}${item.freezer.unit}`}{' '}
                                            &middot; {`${item.freezer.yearModel}`}
                                        </span>
                                        <span class="text-xs">
                                            {item.received ? 'Received' : 'Not received'}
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
