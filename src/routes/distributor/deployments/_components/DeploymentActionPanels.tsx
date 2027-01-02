import type { FC } from 'hono/jsx';
import { FreezerSearchForm } from './FreezerSearchForm';

/**
 * Right-hand column shared by the details and destination-account
 * pages: the deployment date/status forms on top of a freezer
 * search form, each rendered as its own fieldset card (the
 * `AccountAddForm` pattern), with the column keeping fixed
 * fractions from tablet up (`md:basis-1/2`, `lg:basis-1/4`) while
 * the info panel absorbs the rest.
 *
 * The date/status content is caller-supplied: details passes its
 * `DeploymentDateForm` / `DeploymentStatusForm` (Update buttons,
 * PUT against an existing deployment); the draft page passes bare
 * fields (read on Submit, since no deployment exists yet). An
 * optional `footer` renders under the search form — the draft page
 * puts its Submit Deployment button there so the whole workflow
 * lives in this column.
 */
export const DeploymentActionPanels: FC<{
  statusPanel: unknown;
  searchUrl: string;
  footer?: unknown;
}> = ({ statusPanel, searchUrl, footer }) => (
  <div class="flex min-w-0 flex-col gap-4 md:basis-1/2 lg:basis-1/4">
    {statusPanel}
    <FreezerSearchForm searchUrl={searchUrl} />
    {footer}
  </div>
);
