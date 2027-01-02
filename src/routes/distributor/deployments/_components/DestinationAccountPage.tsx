import type { FC } from 'hono/jsx';
import _ from 'lodash';
import { DeploymentActionPanels } from './DeploymentActionPanels';
import { DeploymentDateField } from './DeploymentDateField';
import { DeploymentDetailFreezerItem } from './DeploymentDetailFreezerItem';
import { DeploymentStatusField } from './DeploymentStatusField';

/**
 * Draft page for creating a deployment to a destination account.
 * Shares the details page's skeleton (`DeploymentActionPanels`,
 * info panel, freezer list card); the differences are the draft
 * semantics: status is a bare field (no deployment to update yet),
 * freezer rows are DOM-only, and Submit creates the deployment
 * (hx-include collects the status select and each row's hidden
 * `freezerId`; the route re-renders this page with the error in
 * place on failure, or redirects to `details/:id` on success).
 */
/**
 * The draft freezer list. Rendered by the page initially and
 * re-rendered in full by the Add route (outerHTML swap), so each
 * row's hidden `freezerId` input is server-rendered, never
 * inserted by a beforeend swap.
 */
export const DraftFreezerList: FC<{ items: DeploymentItem[] }> = ({
  items,
}) => (
  <ul id="deployment-items" class="mt-2">
    <li class="text-sm font-medium text-gray-700">Freezer: {items.length}</li>
    {items.map((item) => (
      <DeploymentDetailFreezerItem key={item.id} item={item} mode="draft" />
    ))}
    {items.length === 0 && (
      <li class="text-xs text-gray-400">Freezer List: 0</li>
    )}
  </ul>
);

export const DestinationAccountPage: FC<{
  account: Account;
  error?: string;
  draftItems?: DeploymentItem[];
  statusValue?: string;
  deploymentDateValue?: string;
}> = ({
  account,
  error,
  draftItems = [],
  statusValue = 'processing',
  deploymentDateValue = new Date().toISOString().slice(0, 10),
}) => (
  <div id="destination-account-page">
    {/* row-links */}
    <div class="flex flex-wrap items-center justify-end gap-2">
      <a
        href="/distributor/deployments"
        class="btn btn-md btn-outline rounded-full border-gray-400 text-gray-500"
      >
        <span class="font-semibold">To Deployments</span>
      </a>
      <a
        href={`/distributor/accounts/${account.id}/manage`}
        class="btn btn-md btn-outline rounded-full border-gray-400 text-gray-500"
      >
        <span class="font-semibold">To Account</span>
      </a>
    </div>

    {error && (
      <div class="alert alert-error mt-4" role="alert">
        <span>{error}</span>
      </div>
    )}

    {/* body */}
    <div class="mt-4 min-w-70">
      <div class="flex flex-col gap-4 md:flex-row">
        {/* destination account information */}
        <div class="bg-base-100 min-w-0 flex-1 rounded p-4">
          <div class="flex flex-col">
            <div class="item-label item-label-id">ID: {account.id}</div>
            <div class="item-label">Name:</div>
            <div class="item-value item-value-highlight">{account.name}</div>
            <div class="item-label">Type:</div>
            <div class="item-value">{_.startCase(account.type)}</div>
            <div class="item-label">Phone:</div>
            <div class="item-value">{account.phone}</div>
            <div class="item-label">Address:</div>
            <div class="item-value">{account.addressLine1}</div>
            <div class="item-value">{account.addressLine2}</div>
          </div>
        </div>

        {/* status and search freezer */}
        <DeploymentActionPanels
          statusPanel={
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
              <legend class="fieldset-legend">Deployment</legend>
              <DeploymentDateField
                id="deployment-date-input"
                name="deploymentDate"
                value={deploymentDateValue}
              />
              <div class="mt-4">
                <DeploymentStatusField
                  id="deployment-status-select"
                  name="status"
                  value={statusValue}
                />
              </div>
            </fieldset>
          }
          searchUrl={`/distributor/deployments/destination-account/${account.id}/freezer/search`}
          footer={
            /* Submit reads the status select and each draft row's
               hidden `freezerId` straight from the DOM at click time
               via htmx.ajax — htmx 4's form-value collection does not
               reliably pick up inputs inserted by a beforeend swap. */
            <button
              type="button"
              class="btn btn-neutral w-full"
              hx-on:click={`htmx.ajax('POST', '/distributor/deployments/destination-account/${account.id}', { target: '#destination-account-page', swap: 'outerHTML', values: { status: document.getElementById('deployment-status-select').value, deploymentDate: document.getElementById('deployment-date-input').value, freezerId: [...document.querySelectorAll('#deployment-items input[name=freezerId]')].map((i) => i.value).join(',') } })`}
            >
              Submit Deployment
            </button>
          }
        />
      </div>

      {/* freezer list */}
      <div class="bg-base-100 mt-4 p-4">
        <DraftFreezerList items={draftItems} />
      </div>
    </div>
  </div>
);
