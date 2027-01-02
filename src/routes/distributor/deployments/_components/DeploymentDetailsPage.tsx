import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { DeploymentWithAccounts } from '../deployments.handler';
import { DeploymentActionPanels } from './DeploymentActionPanels';
import { DeploymentDetailFreezerItem } from './DeploymentDetailFreezerItem';
import { formatDeploymentDate } from './DeploymentItem';
import { DeploymentStatusForm } from './DeploymentStatusForm';

export const DeploymentDetailsPage: FC<{ item: DeploymentWithAccounts }> = ({
  item,
}) => {
  const { deployment, origin, destination, receivedCount, items } = item;

  return (
    <>
      {/* row-links */}
      <div class="flex flex-wrap items-center justify-end gap-2">
        <a
          href="/distributor/deployments"
          class="btn btn-md btn-outline rounded-full border-gray-400 text-gray-500"
        >
          <span class="font-semibold">To Deployments</span>
        </a>
        {destination && (
          <a
            href={`/distributor/accounts/${destination.id}/manage`}
            class="btn btn-md btn-outline rounded-full border-gray-400 text-gray-500"
          >
            <span class="font-semibold">To Account</span>
          </a>
        )}
      </div>

      {/* body */}
      <div class="min-w-70">
        <div class="flex flex-col gap-4 md:flex-row">
          {/* deployment information */}
          <div class="bg-base-100 min-w-0 flex-1 rounded p-4">
            <div class="flex flex-col">
              <div class="item-label item-label-id">ID: {deployment.id}</div>
              <div class="item-label">Deployment Date:</div>
              <div class="item-value">
                {formatDeploymentDate(deployment.deploymentDate)}
              </div>
              <div class="item-label">Deployment Status:</div>
              <div class="item-value">{_.startCase(deployment.status)}</div>
              <div class="item-label">Destination:</div>
              <div class="item-value item-value-highlight">
                {destination?.name}
              </div>
              <div class="item-label">Phone:</div>
              <div class="item-value">{destination?.phone}</div>
              <div class="item-label">Address:</div>
              <div class="item-value">{deployment.destinationAddressLine1}</div>
              <div class="item-value">{deployment.destinationAddressLine2}</div>
              <div class="item-label">Origin:</div>
              <div class="item-value">{origin?.name}</div>
            </div>
          </div>

          {/* status and search freezer */}
          <DeploymentActionPanels
            statusPanel={<DeploymentStatusForm item={item} />}
            searchUrl={`/distributor/deployments/details/${deployment.id}/freezer/search`}
          />
        </div>

        {/* freezer list */}
        <div class="bg-base-100 mt-4 p-4">
          <ul id="deployment-details-items" class="mt-2">
            <li class="text-sm font-medium text-gray-700">
              Freezer: {receivedCount} received / {items.length - receivedCount}{' '}
              not received
            </li>
            {items.map((item) => (
              <DeploymentDetailFreezerItem
                key={item.id}
                item={item}
                deploymentId={deployment.id}
              />
            ))}
            {items.length === 0 && (
              <li class="text-xs text-gray-400">Freezer List: 0</li>
            )}
          </ul>
        </div>
      </div>
    </>
  );
};
