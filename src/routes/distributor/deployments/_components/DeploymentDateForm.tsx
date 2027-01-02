import type { FC } from 'hono/jsx';
import type { DeploymentWithAccounts } from '../deployments.handler';
import { DeploymentDateField } from './DeploymentDateField';

/**
 * Deployment-date editor for the details page. The `id="deployment-date"`
 * wrapper is the htmx swap target for `PUT /details/:id/date`, so the
 * route re-renders this same form with the new (or unchanged, on error)
 * date. The explicit Update button is the only submit path.
 */
export const DeploymentDateForm: FC<{
  item: DeploymentWithAccounts;
  error?: string;
}> = ({ item, error }) => {
  return (
    <div id="deployment-date">
      <form
        hx-put={`/distributor/deployments/details/${item.deployment.id}/date`}
        hx-target="#deployment-date"
        hx-swap="outerHTML"
      >
        <DeploymentDateField
          id="deployment-date-input"
          name="deploymentDate"
          value={new Date(item.deployment.deploymentDate)
            .toISOString()
            .slice(0, 10)}
          error={error}
        />
        <div class="mt-2 flex flex-row items-center gap-4">
          <button type="reset" class="btn btn-outline min-w-0 flex-1">
            Reset
          </button>
          <button type="submit" class="btn btn-neutral min-w-0 flex-1">
            Update Date
          </button>
        </div>
      </form>
    </div>
  );
};
