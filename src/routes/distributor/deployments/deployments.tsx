import { DashboardHeader } from '@components/DashboardHeader';
import { Hono } from 'hono';
import {
  DeploymentAddForm,
  DeploymentDetailFreezerItem,
  DeploymentDetailsPage,
  DeploymentList,
  DeploymentStatusForm,
  DeploymentToolbar,
  DestinationAccountPage,
  DraftFreezerList,
  FreezerSearchResult,
  Pagination,
} from './_components/index';
import {
  addFreezerToDeploymentAsync,
  createDeploymentAsync,
  getAccountById,
  getAllAsync,
  getDeploymentByIdAsync,
  getFreezerById,
  parseDeploymentListQuery,
  removeFreezerFromDeploymentAsync,
  updateDeploymentStatusAsync,
} from './deployments.handler';
import _ from 'lodash';

const deploymentRouter = new Hono();

deploymentRouter.get('/', async (c) => {
  const query = parseDeploymentListQuery({
    destinationType: c.req.query('destinationType'),
    sort: c.req.query('sort'),
  });
  const data = await getAllAsync(query);
  return c.render(
    <>
      <DashboardHeader
        header="Deployment Management"
        icon="ph:calendar-blank"
      />
      <DeploymentToolbar query={query} />
      <DeploymentList items={data} />
      <Pagination />

      {/* drawer component */}
      <DeploymentAddForm />
    </>,
    { title: 'Deployments' },
  );
});

deploymentRouter.get('/destination-account/:id', async (c) => {
  // Retrieve destination account details by id from the flattened seed data.
  const id = c.req.param('id');
  const account = await getAccountById(id);

  if (!account) {
    return c.html(<div class="px-4 leading-10">Account not found: {id}</div>);
  }

  return c.render(
    <>
      <DashboardHeader header="New Deployment" icon="ph:calendar-blank" />
      <DestinationAccountPage account={account} />
    </>,
    { title: 'New Deployment' },
  );
});

// Destination-account draft routes. Search/Add mirror the details page's
// fragments, but Add appends a DOM-only draft row (hidden freezerId
// field) to `#deployment-items`; nothing is persisted until the
// creation POST below. Status/freezer state lives in the page DOM and
// is collected by the Submit button via hx-include.

deploymentRouter.get('/destination-account/:id/freezer/search', async (c) => {
  const id = c.req.param('id');
  const freezerId = c.req.query('id');
  const freezer = freezerId ? await getFreezerById(freezerId) : undefined;

  if (!freezer) {
    return c.html(
      <div id="add-freezer" class="px-4 text-sm leading-10">
        No freezer found for the searched id.
      </div>,
    );
  }

  return c.html(
    <FreezerSearchResult
      freezer={freezer}
      addUrl={`/distributor/deployments/destination-account/${id}/freezer/add`}
      listTarget="#deployment-items"
      swap="outerHTML"
      include="#deployment-items"
    />,
  );
});

deploymentRouter.post('/destination-account/:id/freezer/add', async (c) => {
  // The Add button hx-includes the current list, so the body carries
  // the existing draft ids (`freezerId`) plus the newly searched
  // freezer (`id`). The whole list is re-rendered server-side and
  // swapped in with outerHTML — rows are never inserted by a
  // beforeend swap, which htmx 4.0.2 drops for this fragment.
  const body = await c.req.parseBody({ all: true });
  const newId = typeof body.id === 'string' ? body.id : '';
  const rawExisting = body.freezerId;
  const existingIds = (
    Array.isArray(rawExisting) ? rawExisting : rawExisting ? [rawExisting] : []
  ).filter((value): value is string => typeof value === 'string');
  const freezer = newId ? await getFreezerById(newId) : undefined;

  const oobError = (message: string) =>
    c.html(
      <div
        id="add-freezer"
        hx-swap-oob="outerHTML"
        class="mt-4 flex flex-col gap-2"
      >
        <p class="text-sm text-red-500">{message}</p>
        <button
          type="button"
          hx-delete="/distributor/deployments/freezer/close"
          hx-target="#add-freezer"
          hx-swap="outerHTML"
          class="btn btn-compact btn-outline mt-2 ml-auto"
        >
          Close
        </button>
      </div>,
    );

  if (!freezer) return oobError('No freezer found for the searched id.');
  if (existingIds.includes(newId))
    return oobError('Freezer is already on this deployment.');

  const items: DeploymentItem[] = [];
  for (const existingId of existingIds) {
    const existing = await getFreezerById(existingId);
    if (existing)
      items.push({
        id: crypto.randomUUID(),
        freezer: existing,
        received: false,
        receivedAt: null,
      });
  }
  items.push({
    id: crypto.randomUUID(),
    freezer,
    received: false,
    receivedAt: null,
  });

  return c.html(
    <>
      <DraftFreezerList items={items} />
      <div id="add-freezer" hx-swap-oob="outerHTML" class="mt-4">
        <p class="text-xs text-gray-400">
          Search by freezer id to add it to this deployment.
        </p>
      </div>
    </>,
  );
});

/**
 * Create a deployment from the destination-account draft page. Origin
 * comes from the session (`accountId`), never from the client. On
 * success, htmx redirects to the new deployment's details page; on
 * failure, the page is re-rendered with the error in place and the
 * draft freezers/status preserved.
 */
deploymentRouter.post('/destination-account/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.parseBody({ all: true });
  const status = typeof body.status === 'string' ? body.status : '';
  const rawIds = body.freezerId;
  const freezerIds = (
    Array.isArray(rawIds) ? rawIds : rawIds ? [rawIds] : []
  ).filter((value): value is string => typeof value === 'string');
  const originId = c.get('accountId') as string | undefined;
  if (!originId) return c.redirect('/login/select-account');

  const result = await createDeploymentAsync({
    originId,
    destinationId: id,
    status,
    freezerIds,
  });

  if (result.ok && result.item) {
    c.header(
      'HX-Redirect',
      `/distributor/deployments/details/${result.item.deployment.id}`,
    );
    return c.body('');
  }

  const account = await getAccountById(id);
  if (!account) {
    return c.html(
      <div class="px-4 leading-10">Account not found: {id}</div>,
      404,
    );
  }
  const draftItems: DeploymentItem[] = [];
  for (const freezerId of freezerIds) {
    const freezer = await getFreezerById(freezerId);
    if (freezer) {
      draftItems.push({
        id: crypto.randomUUID(),
        freezer,
        received: false,
        receivedAt: null,
      });
    }
  }
  const error = result.ok ? 'Could not create deployment.' : result.error;
  return c.html(
    <DestinationAccountPage
      account={account}
      error={error}
      draftItems={draftItems}
      statusValue={status}
    />,
  );
});

deploymentRouter.get('/details/:id', async (c) => {
  const id = c.req.param('id');
  const item = await getDeploymentByIdAsync(id);

  if (!item) {
    return c.html(
      <div class="px-4 leading-10">Deployment not found: {id}</div>,
    );
  }

  return c.render(
    <>
      <DashboardHeader header="Deployment Details" icon="ph:calendar-blank" />
      <DeploymentDetailsPage item={item} />
    </>,
    { title: 'Deployment Details' },
  );
});

/**
 * Update a deployment's status from the details page. Always returns a
 * 200 form fragment so htmx swaps it into `#deployment-status`: on error
 * the form comes back with the unchanged selection and the message shown
 * in place, rather than a JSON error landing in the page.
 */
deploymentRouter.put('/details/:id/status', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.parseBody();
  const status = typeof body.status === 'string' ? body.status : '';
  const result = await updateDeploymentStatusAsync(id, status);

  if (result.ok && result.item) {
    return c.html(<DeploymentStatusForm item={result.item} />);
  }
  if (result.ok) {
    // Defensive: `ok` without an item should not happen; re-fetch.
    const item = await getDeploymentByIdAsync(id);
    if (item) return c.html(<DeploymentStatusForm item={item} />);
    return c.html(
      <div class="px-4 leading-10">Deployment not found: {id}</div>,
      404,
    );
  }

  const item = await getDeploymentByIdAsync(id);
  if (!item) {
    return c.html(
      <div class="px-4 leading-10">Deployment not found: {id}</div>,
      404,
    );
  }
  return c.html(<DeploymentStatusForm item={item} error={result.error} />);
});

/**
 * Search a freezer for the details page. Same fragment shape as
 * `/freezer/search`, but the Add button posts to the details-scoped
 * `/details/:id/freezer/add` so the unit lands on this deployment.
 */
deploymentRouter.get('/details/:id/freezer/search', async (c) => {
  const id = c.req.param('id');
  const freezerId = c.req.query('id');
  const freezer = freezerId ? await getFreezerById(freezerId) : undefined;

  if (!freezer) {
    return c.html(
      <div id="add-freezer" class="px-4 text-sm leading-10">
        No freezer found for the searched id.
      </div>,
    );
  }

  return c.html(
    <FreezerSearchResult
      freezer={freezer}
      addUrl={`/distributor/deployments/details/${id}/freezer/add`}
      listTarget="#deployment-details-items"
    />,
  );
});

/**
 * Append a freezer to a deployment's items. Success returns the new
 * `<li>` for `beforeend` into `#deployment-details-items` plus an
 * out-of-band reset of `#add-freezer`; failure returns only an
 * out-of-band error fragment replacing `#add-freezer`, so the reason
 * shows next to the search box instead of as a stray list row.
 */
deploymentRouter.post('/details/:id/freezer/add', async (c) => {
  const deploymentId = c.req.param('id');
  const body = await c.req.parseBody();
  const freezerId = typeof body.id === 'string' ? body.id : '';
  const result = await addFreezerToDeploymentAsync(deploymentId, freezerId);

  if (result.ok && result.item) {
    // Append the new row, and out-of-band reset the search result back
    // to the hint so a second click cannot re-add the same freezer.
    return c.html(
      <>
        <DeploymentDetailFreezerItem
          item={result.item}
          deploymentId={deploymentId}
        />
        <div id="add-freezer" hx-swap-oob="outerHTML" class="mt-4">
          <p class="text-xs text-gray-400">
            Search by freezer id to add it to this deployment.
          </p>
        </div>
      </>,
    );
  }
  // Failure: no main-target swap (empty body after the OOB element is
  // extracted), the error replaces the search result in place instead
  // of being appended as a stray row at the bottom of the list.
  const error = result.ok ? 'Could not add freezer.' : result.error;
  return c.html(
    <div
      id="add-freezer"
      hx-swap-oob="outerHTML"
      class="mt-4 flex flex-col gap-2"
    >
      <p class="text-sm text-red-500">{error}</p>
      <button
        type="button"
        hx-delete="/distributor/deployments/freezer/close"
        hx-target="#add-freezer"
        hx-swap="outerHTML"
        class="btn btn-compact btn-outline mt-2 ml-auto"
      >
        Close
      </button>
    </div>,
  );
});

/**
 * Remove a freezer item from a deployment. Success returns an empty
 * fragment so htmx removes the row (`outerHTML` on `closest li`).
 */
deploymentRouter.delete('/details/:id/freezer/:itemId', async (c) => {
  const result = await removeFreezerFromDeploymentAsync(
    c.req.param('id'),
    c.req.param('itemId'),
  );
  if (!result.ok) {
    return c.html(<div class="px-4 leading-10">{result.error}</div>, 404);
  }
  return c.body('');
});

deploymentRouter.get('/account/search', async (c) => {
  const id = c.req.query('id');
  // Should return an account that is a valid deployment destination
  const account = id ? await getAccountById(id) : undefined;

  if (!account) {
    return c.html(
      <div id="destination-account" class="px-4 leading-10">
        No account found for the searched id.
      </div>,
    );
  }

  // Return the found destination account with id and name
  return c.html(
    <div
      id="destination-account"
      class="mt-4 rounded border border-gray-200 p-4 leading-10"
    >
      <div class="text-xs">Id: {account.id}</div>
      <div class="text-lg font-semibold text-gray-500">{account.name}</div>
      <a
        href={`/distributor/deployments/destination-account/${account.id}`}
        class="btn btn-neutral mt-4 w-full"
      >
        Proceed
      </a>
    </div>,
  );
});

deploymentRouter.delete('/freezer/delete', async (c) => {
  const body = await c.req.parseBody();
  const id = typeof body.id === 'string' ? body.id : (c.req.query('id') ?? '');
  const freezer = id ? await getFreezerById(id) : undefined;

  if (!freezer) {
    return c.html(
      <li class="text-xs text-red-500">
        No freezer found for the searched id.
      </li>,
    );
  }

  // Success: return an empty fragment so htmx removes the target <li>.
  return c.body('');
});

/**
 * Dismiss the freezer search result.
 *
 * The response is an empty fragment that htmx swaps over the `#add-freezer`
 * container (`outerHTML`), clearing the searched result from the view.
 */
deploymentRouter.delete('/freezer/close', async (c) => {
  return c.html(<div id="add-freezer" />);
});

export default deploymentRouter;
