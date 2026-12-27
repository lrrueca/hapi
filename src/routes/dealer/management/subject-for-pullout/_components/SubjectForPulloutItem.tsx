import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { SubjectForPulloutWithAccounts } from '../subjectForPullout.handler';
import { SubjectForPulloutEditItem } from './SubjectForPulloutEditItem';

export const SubjectForPulloutItem: FC<{
    item: SubjectForPulloutWithAccounts;
}> = ({ item }) => {
    const { pullout, origin, destination, freezers } = item;

    return (
        <>
            <li class="subject-for-pullout-item">
                <div class="wrapper">
                    <div>
                        <div class="list-label border-none">
                            SubjectForPullout Date:
                        </div>
                        <div>{String(pullout.deploymentDate)}</div>
                        <div class="list-label">Id: {pullout.id}</div>
                        <div class="value-highlight">{destination?.name}</div>

                        <div class="flex flex-row gap-2 border-t border-gray-200">
                            <span class="basis-1/2">
                                <div class="list-label border-none">Status:</div>
                                <div>{_.startCase(pullout.status)}</div>
                            </span>
                        </div>
                    </div>
                    <div>
                        <div class="list-label">Freezers:</div>
                        <div>{`${freezers.length} Total`}</div>
                        <div class="list-label">Address:</div>
                        <div>{pullout.destinationAddressLine1}</div>
                        <div>{pullout.destinationAddressLine2}</div>
                    </div>
                </div>
                <div class="actions">
                    <span class="tooltip" data-tip="Edit">
                        <label
                            for={`subject-for-pullout-edit-form-${pullout.id}`}
                        >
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

            {/* subject-for-pullout edit form drawer component */}
            <SubjectForPulloutEditItem item={item} />
        </>
    );
};
