import { deploymentStatus } from '@lib/config/deployment.config';
import type { FC } from 'hono/jsx';
import type { DeploymentWithAccounts } from '../deployments.handler';

/**
 * Status editor for the deployment details page. The `id="deployment-status"`
 * wrapper is the htmx swap target for `PUT /details/:id/status`, so the
 * route re-renders this same form with the new (or unchanged, on error)
 * selection. The explicit Update button is the only submit path.
 */
export const DeploymentStatusForm: FC<{
  item: DeploymentWithAccounts;
  error?: string;
}> = ({ item, error }) => {
  return (
    <div id="deployment-status">
      <form
        hx-put={`/distributor/deployments/details/${item.deployment.id}/status`}
        hx-target="#deployment-status"
        hx-swap="outerHTML"
        class="flex flex-col gap-4"
      >
        <label for="deployment-status-select" class="label border-none text-gray-500">
          Deployment Status
        </label>
        <select
          id="deployment-status-select"
          name="status"
          class="select w-full"
        >
          {Object.entries(deploymentStatus[0]).map(([value, label]) => (
            <option
              key={value}
              value={value}
              selected={value === item.deployment.status}
            >
              {label}
            </option>
          ))}
        </select>
        {error ? <span class="text-error text-sm">{error}</span> : null}
        <button type="submit" class="btn btn-neutral w-full">
          Update Status
        </button>
      </form>
    </div>
  );
};
