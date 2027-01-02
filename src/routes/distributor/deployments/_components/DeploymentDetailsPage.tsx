import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { DeploymentWithAccounts } from '../deployments.handler';
import { DeploymentActionPanels } from './DeploymentActionPanels';
import { DeploymentDetailFreezerItem } from './DeploymentDetailFreezerItem';
import { formatDeploymentDate } from './DeploymentItem';
import { DeploymentDateForm } from './DeploymentDateForm';
import { DeploymentStatusForm } from './DeploymentStatusForm';

/**
 * The details page's freezer list. Rendered by the page initially
 * and re-rendered in full by the staged Add/Remove routes
 * (outerHTML swap), so the received / not-received header always
 * matches the rows. Freezer edits stay in the DOM until Update
 * Deployment commits them.
 */
export const DetailsFreezerList: FC<{
  items: DeploymentItem[];
  deploymentId: string;
}> = ({ items, deploymentId }) => {
  const receivedCount = items.filter((item) => item.received).length;
  return (
    <ul id="deployment-details-items" class="mt-2">
      <li class="text-sm font-medium text-gray-700">
        Freezer: {receivedCount} received / {items.length - receivedCount} not
        received
      </li>
      {items.map((item) => (
        <DeploymentDetailFreezerItem
          key={item.id}
          item={item}
          deploymentId={deploymentId}
        />
      ))}
      {items.length === 0 && (
        <li class="text-xs text-gray-400">Freezer List: 0</li>
      )}
    </ul>
  );
};

export const DeploymentDetailsPage: FC<{
  item: DeploymentWithAccounts;
  error?: string;
}> = ({ item, error }) => {
  const { deployment, origin, destination, items } = item;

  return (
    <div id="deployment-details-page">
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

      {error && (
        <div class="alert alert-error mt-4" role="alert">
          <span>{error}</span>
        </div>
      )}

      {/* body */}
      <div class="min-w-70">
        <div class="flex flex-col gap-4 md:flex-row">
          {/* deployment information */}
          <div class="bg-base-100 min-w-0 flex-1 rounded p-4">
            <div class="flex flex-col">
              <div class="item-label item-label-id">ID: {deployment.id}</div>
              <div class="item-label">Deployment Date:</div>
              <div id="deployment-date-display" class="item-value">
                {formatDeploymentDate(deployment.deploymentDate)}
              </div>
              <div class="item-label">Deployment Status:</div>
              <div id="deployment-status-display" class="item-value">
                {_.startCase(deployment.status)}
              </div>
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
            statusPanel={
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                <legend class="fieldset-legend">Deployment</legend>
                <DeploymentDateForm item={item} />
                <div class="mt-4">
                  <DeploymentStatusForm item={item} />
                </div>
              </fieldset>
            }
            searchUrl={`/distributor/deployments/details/${deployment.id}/freezer/search`}
            footer={
              /* Commit staged edits: reads the date, status, and
                 each row's hidden `freezerId` straight from the DOM
                 at click time, mirroring the draft page's Submit. */
              <button
                type="button"
                class="btn btn-neutral w-full"
                hx-on:click={`htmx.ajax('PUT', '/distributor/deployments/details/${deployment.id}/update', { target: '#deployment-details-page', swap: 'outerHTML', values: { status: document.getElementById('deployment-status-select').value, deploymentDate: document.getElementById('deployment-date-input').value, freezerId: [...document.querySelectorAll('#deployment-details-items input[name=freezerId]')].map((i) => i.value).join(',') } })`}
              >
                Update Deployment
              </button>
            }
          />
        </div>

        {/* freezer list */}
        <div class="bg-base-100 mt-4 p-4">
          <DetailsFreezerList items={items} deploymentId={deployment.id} />
        </div>
      </div>
    </div>
  );
};
