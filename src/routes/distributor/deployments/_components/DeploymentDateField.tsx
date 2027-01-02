import type { FC } from 'hono/jsx';

/**
 * The deployment-date input for the destination-account draft page.
 * Pure field markup — no form, no submit — read on Submit like the
 * status field. `value` is a `yyyy-mm-dd` string for the native date
 * input.
 */
export const DeploymentDateField: FC<{
  id: string;
  name?: string;
  value: string;
  error?: string;
}> = ({ id, name, value, error }) => (
  <div class="w-full">
    <label for={id}>Deployment Date</label>
    <input id={id} name={name} type="date" value={value} class="input w-full" />
    {error ? <span class="text-error text-sm">{error}</span> : null}
  </div>
);
