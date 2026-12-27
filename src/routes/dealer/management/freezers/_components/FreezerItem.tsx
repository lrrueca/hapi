import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { FreezerDataProps } from '../freezers.handler';
import { FreezerEditItem } from './FreezerEditItem';

export const FreezerItem: FC<{ item: FreezerDataProps }> = ({ item }) => {
    const { freezer, deployment, account } = item;

    return (
        <>
            <li class="freezer-item">
                <div class="wrapper">
                    <div>
                        <div class="list-label list-label-id">{`ID: ${freezer.id}`}</div>
                        <div class="value-highlight">
                            {`${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
                        </div>
                        <div class="list-label">Barcode:</div>
                        <div>{freezer.barcode}</div>
                        <div class="list-label">Capacity Unit:</div>
                        <div>{`${freezer.capacity}${freezer.unit}`}</div>
                        <div class="list-label">Year Model:</div>
                        <div>{freezer.yearModel}</div>
                        <div class="list-label">Status:</div>
                        <div>
                            {deployment.date ? 'Deployed' : 'Not Deployed'}
                        </div>
                        <div class="list-label">Deployment Date:</div>
                        <div>{deployment.date}</div>
                    </div>
                    <div>
                        <div class="list-label">Account:</div>
                        <div>{account.name}</div>
                        <div class="list-label">Account ID:</div>
                        <div>{account.id}</div>
                        <div class="list-label">Account Type:</div>
                        <div>{_.startCase(account.type)}</div>
                        <div class="list-label">Status:</div>
                        <div>{account.isActive ? 'Active' : 'Idle'}</div>
                        <div class="list-label">Address:</div>
                        <div>{account.addressLine1}</div>
                        <div>{account.addressLine2}</div>
                        <div class="list-label">Phone:</div>
                        <div>{account.phone}</div>
                    </div>
                </div>
                <div class="actions">
                    <span class="tooltip" data-tip="Edit">
                        <label for={`freezer-edit-form-${freezer.id}`}>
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

            {/* account edit form drawer component */}
            <FreezerEditItem item={freezer} />
        </>
    );
};
