import type { FC } from 'hono/jsx';
import { FreezerSearchForm } from './FreezerSearchForm';

/**
 * Right-hand column shared by the details and destination-account
 * pages: a status panel on top of a freezer search panel, with the
 * column keeping fixed fractions from tablet up (`md:basis-1/2`,
 * `lg:basis-1/4`) while the info panel absorbs the rest.
 *
 * The status panel content is caller-supplied: details passes its
 * `DeploymentStatusForm` (Update button, PUTs against an existing
 * deployment); the draft page passes a bare `DeploymentStatusField`
 * (read on Submit, since no deployment exists yet).
 */
export const DeploymentActionPanels: FC<{
  statusPanel: unknown;
  searchUrl: string;
}> = ({ statusPanel, searchUrl }) => (
  <div class="flex min-w-0 flex-col gap-4 md:basis-1/2 lg:basis-1/4">
    <div class="rounded border border-gray-200 bg-gray-50 p-4">
      {statusPanel}
    </div>
    <div class="rounded border border-gray-200 bg-gray-50 p-4">
      <FreezerSearchForm searchUrl={searchUrl} />
    </div>
  </div>
);
