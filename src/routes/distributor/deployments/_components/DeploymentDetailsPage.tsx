import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { DeploymentWithAccounts } from '../deployments.handler';
import { DeploymentDetailFreezerItem } from './DeploymentDetailFreezerItem';
import { formatDeploymentDate } from './DeploymentItem';
import { DeploymentStatusForm } from './DeploymentStatusForm';

const caption = 'text-xs font-light text-gray-500';
const value = 'break-words text-base font-medium text-gray-700';
const name = 'break-words text-xl font-semibold text-base-content';

/** One labelled value in the info block; dividers sit between pairs only. */
const InfoPair: FC<{
  label: string;
  children: unknown;
  divider?: boolean;
}> = ({ label, children, divider }) => (
  <div class={divider ? 'border-t border-gray-200 pt-3' : undefined}>
    <div class={caption}>{label}</div>
    {children}
  </div>
);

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
              <div class="item-value">{deployment.deploymentDate}</div>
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
          <div class="flex min-w-0 flex-1 flex-col gap-4">
            <div class="bg-base-100 rounded p-4">
              <DeploymentStatusForm item={item} />
            </div>
            <div class="bg-base-100 rounded p-4">
              <form
                action={`/distributor/deployments/details/${deployment.id}/freezer/search`}
                method="get"
                hx-get={`/distributor/deployments/details/${deployment.id}/freezer/search`}
                hx-target="#add-freezer"
                hx-swap="outerHTML"
                class="flex flex-col gap-4"
              >
                <label for="search-freezer" class="label border-none text-gray-500">
                  Search Freezer
                </label>
                <input
                  id="search-freezer"
                  name="id"
                  type="search"
                  class="input w-full"
                  placeholder="Enter freezer id"
                  required
                />
                <div class="flex flex-row gap-2">
                  <button
                    type="reset"
                    class="btn btn-outline btn-compact border-gray-500 text-gray-500 flex-1"
                  >
                    Clear
                  </button>
                  <button
                    type="submit"
                    class="btn btn-neutral btn-compact flex-1"
                  >
                    Search
                  </button>
                </div>
              </form>
              <div id="add-freezer" class="mt-4">
                <p class="text-xs text-gray-400">
                  Search by freezer id to add it to this deployment.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* freezer list */}
        <div class="p-4 mt-4 bg-base-100">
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
