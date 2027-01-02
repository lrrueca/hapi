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
  Pagination,
} from './_components/index';
import {
  addFreezerToDeploymentAsync,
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

  return c.render(<DestinationAccountPage account={account} />, {
    title: 'Deployment',
  });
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
      <div id="add-freezer" class="px-4 leading-10 text-sm">
        No freezer found for the searched id.
      </div>,
    );
  }

  return c.html(
    <div id="add-freezer" class="mt-4">
      <div class="*:leading-6 md:*:leading-8">
        <div class="text-xs text-gray-400 md:text-sm">Id: {freezer.id}</div>
        <div class="text-sm font-semibold text-gray-500">
          {`${freezer.capacity}${freezer.unit} ${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
        </div>
        <div class="text-xs text-gray-400 md:text-sm">{freezer.barcode}</div>
      </div>
      <div class="my-4 mb-0 flex flex-row items-center gap-2">
        <button
          type="button"
          hx-delete="/distributor/deployments/freezer/close"
          hx-target="#add-freezer"
          hx-swap="outerHTML"
          class="btn btn-compact btn-outline flex-1"
        >
          Close
        </button>
        <button
          type="button"
          hx-post={`/distributor/deployments/details/${id}/freezer/add`}
          hx-vals={JSON.stringify({ id: freezer.id })}
          hx-target="#deployment-details-items"
          hx-swap="beforeend"
          class="btn btn-compact btn-neutral flex-1"
        >
          Add
        </button>
      </div>
    </div>,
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
    <div id="add-freezer" hx-swap-oob="outerHTML" class="mt-4 flex flex-col gap-2">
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

deploymentRouter.get('/freezer/search', async (c) => {
  const id = c.req.query('id');
  const freezer = id ? await getFreezerById(id) : undefined;

  if (!freezer) {
    return c.html(
      <div id="add-freezer" class="px-4 leading-10">
        No freezer found for the searched id.
      </div>,
    );
  }

  // Return the found freezer with an "Add" control that appends the unit to the
  // deployment items list via htmx. The button posts the freezer id (via
  // `hx-vals`) and the response is swapped into `#deployment-items` with
  // `beforeend` so the list grows instead of being replaced.
  return c.html(
    <div
      id="add-freezer"
      class="mt-4 w-full rounded bg-gray-50 md:m-0 md:basis-1/2"
    >
      <div class="*:leading-6 md:*:leading-8">
        <div class="text-xs text-gray-400 md:text-sm">Id: {freezer.id}</div>
        <div class="text-sm font-semibold text-gray-500">
          {`${freezer.capacity}${freezer.unit} ${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
        </div>
        <div class="text-xs text-gray-400 md:text-sm">{freezer.barcode}</div>
      </div>
      <div class="my-4 mb-0 *:w-[8ch] md:mt-16">
        <button
          type="button"
          hx-post="/distributor/deployments/freezer/add"
          hx-vals={JSON.stringify({ id: freezer.id })}
          hx-target="#deployment-items"
          hx-swap="beforeend"
          class="btn btn-sm md:btn-md btn-neutral"
        >
          Add
        </button>
        <button
          type="button"
          hx-delete="/distributor/deployments/freezer/close"
          hx-target="#add-freezer"
          hx-swap="outerHTML"
          class="btn btn-sm md:btn-md btn-outline ml-4"
        >
          Close
        </button>
      </div>
    </div>,
  );
});

/**
 * Append a searched freezer to the deployment items list.
 *
 * The freezer id arrives in the POST body (sent by the "Add" button via
 * `hx-vals`). The resolved unit is rendered as a list item that htmx swaps
 * into `#deployment-items` (beforeend) rather than replacing the whole list.
 */
deploymentRouter.post('/freezer/add', async (c) => {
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

  return c.html(
    <li class="border-gray-200 p-2 **:leading-6 not-first:border-t">
      <div class="flex flex-col md:flex-row">
        <div class="md:basis-1/2">
          <div class="text-xs text-gray-400 lg:text-sm">Id: {freezer.id}</div>
          <div class="text-sm font-semibold text-gray-500 lg:text-lg">
            {`${freezer.capacity}${freezer.unit} ${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
          </div>
        </div>
        <div class="md:basis-1/2">
          <div class="text-xs lg:text-sm">Year Model: {freezer.yearModel}</div>
          <div class="text-xs lg:text-sm">Barcode: {freezer.barcode}</div>
        </div>
      </div>
      <button
        type="button"
        hx-delete="/distributor/deployments/freezer/delete"
        hx-vals={JSON.stringify({ id: freezer.id })}
        hx-target="closest li"
        hx-swap="outerHTML"
        class="btn btn-sm md:btn-md btn-outline btn-error my-2 w-full md:w-[12ch]"
      >
        Delete
      </button>
    </li>,
  );
});

/**
 * Remove a previously-added freezer from the deployment items list.
 *
 * The freezer id arrives in the request body (sent by the "Delete" button via
 * `hx-vals`). The response is an empty fragment that htmx swaps over the
 * button's closest `<li>` (`outerHTML`), removing the whole item from
 * `#deployment-items`.
 */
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
