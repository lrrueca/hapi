import { deploymentStatus } from '@lib/config/deployment.config';
import type { FC } from 'hono/jsx';

/**
 * The deployment-status select shared by the details page (inside
 * `DeploymentStatusForm`) and the destination-account draft page
 * (a bare field read on Submit). Pure field markup — no form, no
 * submit — so each caller decides what submitting means.
 */
export const DeploymentStatusField: FC<{
  id: string;
  name?: string;
  value: string;
  error?: string;
}> = ({ id, name, value, error }) => (
  <>
    <label for={id} class="label border-none text-gray-500">
      Deployment Status
    </label>
    <select id={id} name={name} class="select w-full">
      {Object.entries(deploymentStatus[0]).map(([optionValue, label]) => (
        <option
          key={optionValue}
          value={optionValue}
          selected={optionValue === value}
        >
          {label}
        </option>
      ))}
    </select>
    {error ? <span class="text-error text-sm">{error}</span> : null}
  </>
);
