import { DashboardHeader } from '@components/DashboardHeader';
import { Hono } from 'hono';
import {
  DeploymentAddForm,
  DeploymentList,
  DeploymentToolbar,
  Pagination,
} from './_components/index';
import { getAccountById, getAllAsync, getFreezerById } from './deployments.handler';
import _ from 'lodash';

const deploymentRouter = new Hono();

deploymentRouter.get('/', async (c) => {
  const data = await getAllAsync();
  return c.render(
    <>
      <DashboardHeader
        header="Deployment Management"
        icon="ph:calendar-blank"
      />
      <DeploymentToolbar />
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
  const id = c.req.param("id");
  const account = await getAccountById(id);

  if (!account) {
    return c.html(
      <div class="px-4 leading-10">Account not found: {id}</div>,
    );
  }

  return c.render(
    <div class="p-4 *:text-sm *:text-gray-400 *:font-semibold *:leading-8 row-span-full bg-base-100">
      <div class="p-2">
        <div class="text-sm">Id: {account.id}</div>
        <div class="text-gray-500 text-lg">{account.name}</div>
        <div>{_.startCase(account.type)}</div>
        <div>{account.addressLine1}</div>
        <div>{account.addressLine2}</div>
        <div>Phone: {account.phone}</div>
      </div>
      <div class="*:font-normal p-2 px-4 w-full rounded border-gray-200 bg-gray-50">
        <form
          action="/distributor/deployments/freezer/search"
          method="get"
          hx-get="/distributor/deployments/freezer/search"
          hx-target="#add-freezer"
          hx-swap="outerHTML"
        >
          <label for="search-freezer">Search Freezer</label>
          <input
            id="search-freezer"
            name="id"
            type="search"
            class="w-full input"
            placeholder="Enter freezer id"
            required
          />
          <div class="my-4 mb-2 w-full flex flex-row justify-evenly gap-2 *:w-[8ch]">
            <button type="submit" class="btn btn-sm btn-outline text-gray-400 border-gray-400">Search</button>
            <button type="reset" class="btn btn-sm btn-outline text-gray-400 border-gray-400">Clear</button>
          </div>
        </form>
      </div>
      <div id="add-freezer" />
      <div>
        <ul id="deployment-items" class="mt-2">
          <li>Freezer List: 0</li>
        </ul>
      </div>
    </div>,
    { title: "Deployment" }
  );
});

deploymentRouter.get('/account/search', async (c) => {
  const id = c.req.query("id");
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
    <div id="destination-account" class="mt-4 p-4 leading-10 border border-gray-200 rounded">
      <div class="text-xs">Id: {account.id}</div>
      <div class="text-lg font-semibold text-gray-500">
        {account.name}
      </div>
      <a href={`/distributor/deployments/destination-account/${account.id}`} class="mt-4 w-full btn btn-neutral">
        Proceed
      </a>
    </div>,
  );
});

deploymentRouter.get('/freezer/search', async (c) => {
  const id = c.req.query("id");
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
    <div id="add-freezer" class="mt-4 p-4 rounded bg-gray-50">
      <div class="*:leading-6">
        <div class="text-xs text-gray-400">Id: {freezer.id}</div>
        <div class="text-sm text-gray-500 font-semibold">
          {`${freezer.capacity}${freezer.unit} ${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
        </div>
        <div class="text-xs text-gray-400">{freezer.barcode}</div>
      </div>
      <div class="my-4 mb-0 flex flex-row justify-evenly gap-2 *:w-[ch]">
        <button
          type="button"
          hx-post="/distributor/deployments/freezer/add"
          hx-vals={JSON.stringify({ id: freezer.id })}
          hx-target="#deployment-items"
          hx-swap="beforeend"
          class="btn btn-sm btn-neutral"
        >
          Add
        </button>
        <button
          type="button"
          hx-delete="/distributor/deployments/freezer/close"
          hx-target="#add-freezer"
          hx-swap="outerHTML"
          class="btn btn-sm btn-outline"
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
  const id =
    typeof body.id === 'string' ? body.id : c.req.query('id') ?? '';
  const freezer = id ? await getFreezerById(id) : undefined;

  if (!freezer) {
    return c.html(
      <li class="text-xs text-red-500">No freezer found for the searched id.</li>,
    );
  }

  return c.html(
    <li class="*:leading-6 p-2 not-first:border-t border-gray-200">
      <div class="text-xs text-gray-400">Id: {freezer.id}</div>
      <div class="text-sm text-gray-500 font-semibold">
        {`${freezer.capacity}${freezer.unit} ${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
      </div>
      <div class="text-xs text-gray-400">{freezer.barcode}</div>
      <button
        type="button"
        hx-delete="/distributor/deployments/freezer/delete"
        hx-vals={JSON.stringify({ id: freezer.id })}
        hx-target="closest li"
        hx-swap="outerHTML"
        class="my-2 btn btn-sm btn-outline btn-error w-full"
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
  const id =
    typeof body.id === 'string' ? body.id : c.req.query('id') ?? '';
  const freezer = id ? await getFreezerById(id) : undefined;

  if (!freezer) {
    return c.html(
      <li class="text-xs text-red-500">No freezer found for the searched id.</li>,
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
