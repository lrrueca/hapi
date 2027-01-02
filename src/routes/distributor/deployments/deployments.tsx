import { DashboardHeader } from '@components/DashboardHeader';
import { Hono } from 'hono';
import {
  DeploymentAddForm,
  DeploymentDateForm,
  DeploymentDetailsPage,
  DetailsFreezerList,
  DeploymentList,
  DeploymentStatusForm,
  DeploymentToolbar,
  DestinationAccountPage,
  DraftFreezerList,
  FreezerSearchActions,
  FreezerSearchResult,
  Pagination,
  formatDeploymentDate,
} from './_components/index';
import {
  createDeploymentAsync,
  getAccountById,
  getAllAsync,
  getDeploymentByIdAsync,
  getFreezerById,
  parseDeploymentDateInput,
  parseDeploymentListQuery,
  updateDeploymentAsync,
  updateDeploymentDateAsync,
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

  // Carried from the add drawer via `?deploymentDate=`; invalid values
  // fall back to the page's today default.
  const deploymentDateValue = parseDeploymentDateInput(
    c.req.query('deploymentDate'),
  )?.slice(0, 10);

  return c.render(
    <>
      <DashboardHeader header="New Deployment" icon="ph:calendar-blank" />
      <DestinationAccountPage
        account={account}
        deploymentDateValue={deploymentDateValue}
      />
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
    <>
      <FreezerSearchResult
        freezer={freezer}
        addUrl={`/distributor/deployments/destination-account/${id}/freezer/add`}
        listTarget="#deployment-items"
        swap="outerHTML"
        include="#deployment-items"
      />
      {/* Hide Clear/Search while the result's Add/Close are showing. */}
      <FreezerSearchActions oob hidden />
    </>,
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
      <div id="add-freezer" hx-swap-oob="outerHTML" class="mt-2">
        <p class="text-xs text-gray-400">
          Search by freezer id to add it to this deployment.
        </p>
      </div>
      <FreezerSearchActions oob />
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
  const deploymentDate =
    typeof body.deploymentDate === 'string' ? body.deploymentDate : undefined;
  // htmx.ajax `values` comma-joins arrays, so split back apart.
  const rawIds = body.freezerId;
  const freezerIds = (Array.isArray(rawIds) ? rawIds : rawIds ? [rawIds] : [])
    .flatMap((value) => (typeof value === 'string' ? value.split(',') : []))
    .filter(Boolean);
  const originId = c.get('accountId') as string | undefined;
  if (!originId) return c.redirect('/login/select-account');

  const result = await createDeploymentAsync({
    originId,
    destinationId: id,
    status,
    freezerIds,
    deploymentDate,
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
      deploymentDateValue={deploymentDate}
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
    return c.html(
      <>
        <DeploymentStatusForm item={result.item} />
        <div
          id="deployment-status-display"
          hx-swap-oob="outerHTML"
          class="item-value"
        >
          {_.startCase(result.item.deployment.status)}
        </div>
      </>,
    );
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
 * Update a deployment's date from the details page. Always returns a
 * 200 form fragment so htmx swaps it into `#deployment-date`: on error
 * the form comes back with the unchanged date and the message shown
 * in place, rather than a JSON error landing in the page.
 */
deploymentRouter.put('/details/:id/date', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.parseBody();
  const deploymentDate =
    typeof body.deploymentDate === 'string' ? body.deploymentDate : '';
  const result = await updateDeploymentDateAsync(id, deploymentDate);

  if (result.ok && result.item) {
    return c.html(
      <>
        <DeploymentDateForm item={result.item} />
        <div
          id="deployment-date-display"
          hx-swap-oob="outerHTML"
          class="item-value"
        >
          {formatDeploymentDate(result.item.deployment.deploymentDate)}
        </div>
      </>,
    );
  }
  if (result.ok) {
    // Defensive: `ok` without an item should not happen; re-fetch.
    const item = await getDeploymentByIdAsync(id);
    if (item) return c.html(<DeploymentDateForm item={item} />);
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
  return c.html(<DeploymentDateForm item={item} error={result.error} />);
});

/**
 * Zip hx-included `freezerId`/`received` pairs from a POST body
 * (`parseBody({ all: true })`) into staged-list entries, keeping
 * DOM order. Missing `received` values default to false.
 */
const zipIncludedPairs = (
  body: Record<string, unknown>,
): { freezerId: string; received: boolean }[] => {
  const asStrings = (value: unknown): string[] =>
    Array.isArray(value)
      ? value.filter((v): v is string => typeof v === 'string')
      : typeof value === 'string'
        ? [value]
        : [];
  const ids = asStrings(body.freezerId);
  const flags = asStrings(body.received);
  return ids.map((freezerId, index) => ({
    freezerId,
    received: flags[index] === '1',
  }));
};

/** Same as `zipIncludedPairs`, reading from DELETE query params. */
const zipQueryPairs = (
  params: URLSearchParams,
): { freezerId: string; received: boolean }[] =>
  params.getAll('freezerId').map((freezerId, index) => ({
    freezerId,
    received: params.getAll('received')[index] === '1',
  }));

/** Resolve staged entries to list items; unknown ids are skipped. */
const buildStagedItems = async (
  entries: { freezerId: string; received: boolean }[],
): Promise<DeploymentItem[]> => {
  const items: DeploymentItem[] = [];
  for (const { freezerId, received } of entries) {
    const freezer = await getFreezerById(freezerId);
    if (freezer)
      items.push({
        id: crypto.randomUUID(),
        freezer,
        received,
        receivedAt: null,
      });
  }
  return items;
};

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
    <>
      <FreezerSearchResult
        freezer={freezer}
        addUrl={`/distributor/deployments/details/${id}/freezer/add`}
        listTarget="#deployment-details-items"
        swap="outerHTML"
        include="#deployment-details-items"
      />
      {/* Hide Clear/Search while the result's Add/Close are showing. */}
      <FreezerSearchActions oob hidden />
    </>,
  );
});

/**
 * Stage a freezer on the details page's list. The store is not
 * touched — the whole list is re-rendered server-side from the
 * hx-included `freezerId`/`received` pairs plus the new freezer, so
 * the received header stays accurate; Update Deployment commits
 * the staged list. Failure returns only an out-of-band error
 * fragment replacing `#add-freezer`, so the reason shows next to
 * the search box instead of as a stray list row.
 */
deploymentRouter.post('/details/:id/freezer/add', async (c) => {
  const deploymentId = c.req.param('id');
  const body = await c.req.parseBody({ all: true });
  const freezerId = typeof body.id === 'string' ? body.id : '';
  const freezer = freezerId ? await getFreezerById(freezerId) : undefined;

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
  const entries = zipIncludedPairs(body);
  if (entries.some((entry) => entry.freezerId === freezerId)) {
    return oobError('Freezer is already on this deployment.');
  }

  const items = await buildStagedItems([
    ...entries,
    { freezerId, received: false },
  ]);
  return c.html(
    <>
      <DetailsFreezerList items={items} deploymentId={deploymentId} />
      <div id="add-freezer" hx-swap-oob="outerHTML" class="mt-2">
        <p class="text-xs text-gray-400">
          Search by freezer id to add it to this deployment.
        </p>
      </div>
      <FreezerSearchActions oob />
    </>,
  );
});

/**
 * Stage a freezer removal on the details page. htmx 4 sends DELETE
 * parameters in the query string, so `id` and the hx-included
 * `freezerId`/`received` pairs are read from the URL. The whole
 * list is re-rendered without the removed freezer; the store is
 * not touched until Update Deployment.
 */
deploymentRouter.delete('/details/:id/freezer/remove', async (c) => {
  const deploymentId = c.req.param('id');
  const params = new URL(c.req.url).searchParams;
  const id = params.get('id') ?? '';
  const entries = zipQueryPairs(params).filter(
    (entry) => entry.freezerId && entry.freezerId !== id,
  );
  const items = await buildStagedItems(entries);
  return c.html(
    <DetailsFreezerList items={items} deploymentId={deploymentId} />,
  );
});

/**
 * Commit staged edits from the details page: date, status, and the
 * freezer list read from the DOM at click time. Success re-renders
 * the whole page from the store; failure re-renders it with the
 * error in place and the current (stored) values.
 */
deploymentRouter.put('/details/:id/update', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.parseBody({ all: true });
  const status = typeof body.status === 'string' ? body.status : undefined;
  const deploymentDate =
    typeof body.deploymentDate === 'string' ? body.deploymentDate : undefined;
  // htmx.ajax `values` comma-joins arrays, so split back apart.
  const rawIds = body.freezerId;
  const freezerIds = (Array.isArray(rawIds) ? rawIds : rawIds ? [rawIds] : [])
    .flatMap((value) => (typeof value === 'string' ? value.split(',') : []))
    .filter(Boolean);

  const result = await updateDeploymentAsync(id, {
    deploymentDate,
    status,
    freezerIds,
  });
  if (result.ok && result.item) {
    return c.html(<DeploymentDetailsPage item={result.item} />);
  }
  const fresh = await getDeploymentByIdAsync(id);
  if (!fresh) {
    return c.html(
      <div class="px-4 leading-10">Deployment not found: {id}</div>,
      404,
    );
  }
  return c.html(
    <DeploymentDetailsPage
      item={fresh}
      error={result.ok ? 'Could not update deployment.' : result.error}
    />,
  );
});

deploymentRouter.get('/account/search', async (c) => {
  const id = c.req.query('id');
  // Carry the drawer's deployment date through to the draft page;
  // invalid values are dropped and the page defaults to today.
  const deploymentDate = parseDeploymentDateInput(
    c.req.query('deploymentDate'),
  )?.slice(0, 10);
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
        href={`/distributor/deployments/destination-account/${account.id}${deploymentDate ? `?deploymentDate=${deploymentDate}` : ''}`}
        class="btn btn-neutral mt-4 w-full"
      >
        Proceed
      </a>
    </div>,
  );
});

deploymentRouter.delete('/freezer/delete', async (c) => {
  // The button hx-includes the current list, so the query carries
  // every draft freezer id (`freezerId`) plus the one to remove
  // (`id`) — htmx 4 sends DELETE parameters in the query string,
  // not the body. The whole list is re-rendered server-side and
  // swapped in with outerHTML — removing only the row <li> left the
  // `Freezer: N` header stale.
  const params = new URL(c.req.url).searchParams;
  const id = params.get('id') ?? '';
  const existingIds = params.getAll('freezerId');

  const items: DeploymentItem[] = [];
  for (const existingId of existingIds) {
    if (existingId === id) continue;
    const freezer = await getFreezerById(existingId);
    if (freezer)
      items.push({
        id: crypto.randomUUID(),
        freezer,
        received: false,
        receivedAt: null,
      });
  }
  return c.html(<DraftFreezerList items={items} />);
});

/**
 * Dismiss the freezer search result.
 *
 * The response is an empty fragment that htmx swaps over the `#add-freezer`
 * container (`outerHTML`), clearing the searched result from the view.
 */
deploymentRouter.delete('/freezer/close', async (c) => {
  return c.html(
    <>
      <div id="add-freezer" class="mt-2">
        <p class="text-xs text-gray-400">
          Search by freezer id to add it to this deployment.
        </p>
      </div>
      <FreezerSearchActions oob />
    </>,
  );
});

export default deploymentRouter;
