import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { DeploymentWithAccounts } from '../deployments.handler';
import { DeploymentEditItem } from './DeploymentEditItem';

export const DeploymentItem: FC<{ item: DeploymentWithAccounts }> = ({
  item,
}) => {
  const { deployment, destination, freezers, receivedCount } = item;

  return (
    <>
      <li class="item-row">
        <div class="item-body">
          <div>
            <div class="item-label">Deployment Date:</div>
            <div class="item-value">{String(deployment.deploymentDate)}</div>
            <div class="item-label item-label-id">Id: {deployment.id}</div>
            <div class="item-value item-value-highlight">{destination?.name}</div>
            <div class="item-label">Status:</div>
            <div class="item-value">{_.startCase(deployment.status)}</div>
          </div>
          <div>
            <div class="item-label">Freezers:</div>
            <div class="item-value">{`${receivedCount} / ${freezers.length} received`}</div>
            <div class="item-label">Phone:</div>
            <div class="item-value">{destination?.phone}</div>
            <div class="item-label">Address:</div>
            <div class="item-value">{deployment.destinationAddressLine1}</div>
            <div class="item-value">{deployment.destinationAddressLine2}</div>
          </div>
        </div>
        <div class="item-actions">
          <span class="tooltip" data-tip="Edit">
            <label for={`deployment-edit-form-${deployment.id}`}>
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

      {/* deployment edit form drawer component */}
      <DeploymentEditItem item={item} />
    </>
  );
};
