import { DashboardHeader } from '@components/DashboardHeader';
import { Hono } from 'hono';
import {
    Pagination,
    SubjectForPulloutAddForm,
    SubjectForPulloutList,
    SubjectForPulloutToolbar,
} from './_components/index';
import {
    getAccountById,
    getAllAsync,
    getFreezerById,
} from './subjectForPullout.handler';
import _ from 'lodash';
import { pulloutOriginStatusOptions } from '@/lib/config/pullout.config';

const subjectForPulloutRouter = new Hono();

subjectForPulloutRouter.get('/', async (c) => {
    const data = await getAllAsync();
    return c.render(
        <>
            <DashboardHeader
                header="SubjectForPullout Management"
                icon="ph:calendar-blank"
            />
            <SubjectForPulloutToolbar />
            <SubjectForPulloutList items={data} />
            <Pagination />

            {/* drawer component */}
            <SubjectForPulloutAddForm />
        </>,
        { title: 'SubjectForPullouts' },
    );
});

subjectForPulloutRouter.get('/destination-account/:id', async (c) => {
    // Retrieve destination account details by id from the flattened seed data.
    const id = c.req.param('id');
    const account = await getAccountById(id);

    if (!account) {
        return c.html(
            <div class="px-4 leading-10">Account not found: {id}</div>,
        );
    }

    return c.render(
        <div class="bg-base-100 row-span-full p-4 *:text-sm *:leading-8 *:font-semibold *:text-gray-400">
            {/* account-section */}
            <div class="flex flex-col p-2 md:flex-row md:gap-4">
                <div class="md:basis-1/2">
                    <div class="text-sm">Id: {account.id}</div>
                    <div class="text-lg text-gray-500">{account.name}</div>
                    <div>{_.startCase(account.type)}</div>
                </div>
                <div class="md:basis-1/2">
                    <div class="text-sm">Address:</div>
                    <div>{account.addressLine1}</div>
                    <div>{account.addressLine2}</div>
                    <div>Phone: {account.phone}</div>
                </div>
            </div>

            {/* form-section*/}
            <div class="flex w-full flex-col rounded border-gray-200 bg-gray-50 p-4 *:font-normal md:flex-row md:gap-4">
                <form
                    action="/dealer/management/subject-for-pullout/freezer/search"
                    method="get"
                    hx-get="/dealer/management/subject-for-pullout/freezer/search"
                    hx-target="#add-freezer"
                    hx-swap="outerHTML"
                    class="*:block md:basis-1/2"
                >
                    <label for="subject-for-pullout-status" class="label">
                        SubjectForPullout Status
                    </label>
                    <select id="subject-for-pullout-status" class="input">
                        {Object.entries(pulloutOriginStatusOptions[0]).map(
                            ([value, label], i) => (
                                <option
                                    key={value}
                                    value={value}
                                    selected={i === 0}
                                >
                                    {label}
                                </option>
                            ),
                        )}
                    </select>

                    <label for="search-freezer" class="label">
                        Search Freezer
                    </label>
                    <input
                        id="search-freezer"
                        name="id"
                        type="search"
                        class="input"
                        placeholder="Enter freezer id"
                        required
                    />
                    <div class="my-4 mb-2 flex flex-row justify-evenly gap-2 *:w-[8ch]">
                        <button
                            type="submit"
                            class="btn btn-sm md:btn-md btn-outline border-gray-400 text-gray-400"
                        >
                            Search
                        </button>
                        <button
                            type="reset"
                            class="btn btn-sm md:btn-md btn-outline ml-4 border-gray-400 text-gray-400"
                        >
                            Clear
                        </button>
                        <button
                            type="submit"
                            class="btn btn-sm md:btn-md btn-neutral ml-4"
                            disabled
                        >
                            Submit
                        </button>
                    </div>
                </form>
                <div id="add-freezer" class="md:basis-1/2" />
            </div>

            {/* freezer-list-section */}
            <div class="basis-full">
                <ul id="subject-for-subject-for-pullout-items" class="mt-2">
                    <li>Freezer List: 0</li>
                </ul>
            </div>
        </div>,
        { title: 'SubjectForPullout' },
    );
});

subjectForPulloutRouter.get('/account/search', async (c) => {
    const id = c.req.query('id');
    // Should return an account that is a valid pullout destination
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
            <div class="text-lg font-semibold text-gray-500">
                {account.name}
            </div>
            <a
                href={`/dealer/management/subject-for-pullout/destination-account/${account.id}`}
                class="btn btn-neutral mt-4 w-full"
            >
                Proceed
            </a>
        </div>,
    );
});

subjectForPulloutRouter.get('/freezer/search', async (c) => {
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
    // pullout items list via htmx. The button posts the freezer id (via
    // `hx-vals`) and the response is swapped into `#subject-for-subject-for-pullout-items` with
    // `beforeend` so the list grows instead of being replaced.
    return c.html(
        <div
            id="add-freezer"
            class="mt-4 w-full rounded bg-gray-50 md:m-0 md:basis-1/2"
        >
            <div class="*:leading-6 md:*:leading-8">
                <div class="text-xs text-gray-400 md:text-sm">
                    Id: {freezer.id}
                </div>
                <div class="text-sm font-semibold text-gray-500">
                    {`${freezer.capacity}${freezer.unit} ${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
                </div>
                <div class="text-xs text-gray-400 md:text-sm">
                    {freezer.barcode}
                </div>
            </div>
            <div class="my-4 mb-0 *:w-[8ch] md:mt-16">
                <button
                    type="button"
                    hx-post="/dealer/management/subject-for-pullout/freezer/add"
                    hx-vals={JSON.stringify({ id: freezer.id })}
                    hx-target="#subject-for-subject-for-pullout-items"
                    hx-swap="beforeend"
                    class="btn btn-sm md:btn-md btn-neutral"
                >
                    Add
                </button>
                <button
                    type="button"
                    hx-delete="/dealer/management/subject-for-pullout/freezer/close"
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
 * Append a searched freezer to the pullout items list.
 *
 * The freezer id arrives in the POST body (sent by the "Add" button via
 * `hx-vals`). The resolved unit is rendered as a list item that htmx swaps
 * into `#subject-for-subject-for-pullout-items` (beforeend) rather than replacing the whole list.
 */
subjectForPulloutRouter.post('/freezer/add', async (c) => {
    const body = await c.req.parseBody();
    const id =
        typeof body.id === 'string' ? body.id : (c.req.query('id') ?? '');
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
                    <div class="text-xs text-gray-400 lg:text-sm">
                        Id: {freezer.id}
                    </div>
                    <div class="text-sm font-semibold text-gray-500 lg:text-lg">
                        {`${freezer.capacity}${freezer.unit} ${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
                    </div>
                </div>
                <div class="md:basis-1/2">
                    <div class="text-xs lg:text-sm">
                        Year Model: {freezer.yearModel}
                    </div>
                    <div class="text-xs lg:text-sm">
                        Barcode: {freezer.barcode}
                    </div>
                </div>
            </div>
            <button
                type="button"
                hx-delete="/dealer/management/subject-for-pullout/freezer/delete"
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
 * Remove a previously-added freezer from the pullout items list.
 *
 * The freezer id arrives in the request body (sent by the "Delete" button via
 * `hx-vals`). The response is an empty fragment that htmx swaps over the
 * button's closest `<li>` (`outerHTML`), removing the whole item from
 * `#subject-for-subject-for-pullout-items`.
 */
subjectForPulloutRouter.delete('/freezer/delete', async (c) => {
    const body = await c.req.parseBody();
    const id =
        typeof body.id === 'string' ? body.id : (c.req.query('id') ?? '');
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
subjectForPulloutRouter.delete('/freezer/close', async (c) => {
    return c.html(<div id="add-freezer" />);
});

export default subjectForPulloutRouter;
