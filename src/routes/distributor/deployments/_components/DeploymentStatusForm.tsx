import type { FC } from 'hono/jsx';
import type { DeploymentWithAccounts } from '../deployments.handler';
import { DeploymentStatusField } from './DeploymentStatusField';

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
      >
        <DeploymentStatusField
          id="deployment-status-select"
          name="status"
          value={item.deployment.status}
          error={error}
        />
        <div class="mt-2 flex flex-row items-center gap-4">
          <button type="reset" class="btn btn-outline min-w-0 flex-1">
            Reset
          </button>
          <button type="submit" class="btn btn-neutral min-w-0 flex-1">
            Update Status
          </button>
        </div>
      </form>
    </div>
  );
};
