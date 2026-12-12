import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { PulloutWithAccounts } from '../pullout.handler';
import { PulloutEditItem } from './PulloutEditItem';

export const PulloutItem: FC<{ item: PulloutWithAccounts }> = ({ item }) => {
    const { pullout, origin, destination, freezers } = item;

    return (
        <>
            <li class="pullout-item">
                <div class="wrapper">
                    <div>
                        <div class="label border-none">Pullout Date:</div>
                        <div>{String(pullout.pulloutDate)}</div>
                        <div class="label">Id: {pullout.id}</div>
                        <div class="value-highlight">{destination?.name}</div>

                        <div class="flex flex-row gap-2 border-t border-gray-200">
                            <span class="basis-1/2">
                                <div class="label border-none">
                                    Origin Status:
                                </div>
                                <div>{_.startCase(pullout.originStatus)}</div>
                            </span>
                            <span class="basis-1/2">
                                <div class="label border-none">
                                    Destination Status:
                                </div>
                                <div>
                                    {_.startCase(pullout.destinationStatus)}
                                </div>
                            </span>
                        </div>
                    </div>
                    <div>
                        <div class="label">Freezers:</div>
                        <div>{`${freezers.length} Total`}</div>
                        <div class="label">Address:</div>
                        <div>{pullout.destinationAddressLine1}</div>
                        <div>{pullout.destinationAddressLine2}</div>
                    </div>
                </div>
                <div class="actions">
                    <span class="tooltip" data-tip="Edit">
                        <label for={`pullout-edit-form-${pullout.id}`}>
                            <Icon icon="ph:note-pencil" />
                        </label>
                    </span>
                    <span>
                        <button class="tooltip" data-tip="Delete">
                            <Icon icon="ph:eraser" />
                        </button>
                    </span>
                </div>
            </li>

            {/* pullout edit form drawer component */}
            <PulloutEditItem item={item} />
        </>
    );
};
