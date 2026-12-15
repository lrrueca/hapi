import { DashboardHeader } from '@components/DashboardHeader';
import { Hono, type Context } from 'hono';
import {
    AccountAddForm,
    AccountAddHapistoreForm,
    AccountDetails,
    AccountList,
    AccountPage,
    AccountPageToolbar,
    AccountToolbar,
    Pagination,
} from './_components/index';

import {
    createAccount,
    createHapistore,
    deleteAccount,
    getAllAccounts,
    getAccountData,
    updateAccount,
} from './accounts.handler';

import {
    buildQuery,
    parseFields,
    parseListQuery,
    type AccountListQuery,
} from './_helpers';

const accountsRouter = new Hono();

/**
 * Render the account list + pagination fragment for HTMX swaps.
 *
 * Returns only the `<ul>` and the pagination controls so htmx can replace
 * them in place without re-rendering the whole page.
 */
const renderAccountList = async (
    c: Context,
    distributorAccountId: string,
    filters: AccountListQuery,
) => {
    const result = await getAllAccounts(distributorAccountId, filters);
    const query = buildQuery(filters, {});
    return c.html(
        <>
            <AccountList items={result.items} query={query} />
            <Pagination
                page={result.page}
                totalPages={result.totalPages}
                query={query}
            />
        </>,
    );
};

accountsRouter.get('/', async (c) => {
    const distributorAccountId = c.get('accountId');
    const filters = parseListQuery(c.req.query());
    const result = await getAllAccounts(distributorAccountId, filters);
    const query = buildQuery(filters, {});

    return c.render(
        <>
            <DashboardHeader
                header="Account Management"
                icon="ph:address-book"
            />
            <AccountToolbar filters={filters} />
            <AccountList items={result.items} query={query} />
            <Pagination
                page={result.page}
                totalPages={result.totalPages}
                query={query}
            />

            {/* drawer components */}
            <AccountAddForm />
        </>,
        { title: 'Accounts' },
    );
});

/**
 * Create a new account within the logged-in distributor's branch.
 *
 * The form posts to this route via HTMX (`hx-post`); on success the response
 * is the refreshed account list swapped into `#account-list`. The backend
 * automatically sets `distributorId` to the logged-in distributor and `parentId`
 * to the distributor itself.
 */
accountsRouter.post('/', async (c) => {
    const distributorAccountId = c.get('accountId');
    const filters = parseListQuery(c.req.query());
    const { field } = await parseFields(c);

    await createAccount(distributorAccountId, {
        type: field('type'),
        name: field('name'),
        addressLine1: field('addressLine1'),
        addressLine2: field('addressLine2'),
        phone: field('phone'),
        isrCode: field('isrCode') || null,
        sapCode: field('sapCode') || null,
    });

    return renderAccountList(c, distributorAccountId, filters);
});

/**
 * Create a new hapistore account under a dealer.
 *
 * The form posts to this route via HTMX (`hx-post`); on success the response
 * is the refreshed account list swapped into `#account-list`. The dealer
 * (`:parentId`) is verified to belong to the distributor's branch before
 * insert. The account type is forced to "hapistore".
 */
accountsRouter.post('/:parentId/hapistore', async (c) => {
    const distributorAccountId = c.get('accountId');
    const parentId = c.req.param('parentId');
    const { field } = await parseFields(c);

    await createHapistore(distributorAccountId, parentId, {
        name: field('name'),
        addressLine1: field('addressLine1'),
        addressLine2: field('addressLine2'),
        phone: field('phone'),
        isrCode: field('isrCode') || null,
        sapCode: field('sapCode') || null,
    });

    // Redirect back to the manage page so the user sees the updated context.
    return c.redirect(`/distributor/accounts/${parentId}/manage`);
});

/**
 * Render the account-details fragment for HTMX swaps on the manage page.
 *
 * Returns just the `#account-details-<accountId>` panel so a successful edit
 * can refresh the details in place instead of navigating away from the page.
 */
const renderAccountDetails = (c: Context, account: Account) => {
    return c.html(<AccountDetails item={account} />);
};

/**
 * Update an existing account.
 *
 * Two callers, distinguished by the `variant` field the edit drawer sends:
 * - Manage page (`variant=details`): the response is the refreshed
 *   `#account-details-<accountId>` fragment, swapped into the details panel so
 *   the edit is visible immediately without leaving the page.
 * - List page (no `variant`): the response is the refreshed account list,
 *   swapped into `#account-list`.
 */
accountsRouter.put('/:id', async (c) => {
    const distributorAccountId = c.get('accountId');
    const filters = parseListQuery(c.req.query());
    const id = c.req.param('id');
    const { field } = await parseFields(c);

    const updated = await updateAccount(id, {
        name: field('name'),
        addressLine1: field('addressLine1'),
        addressLine2: field('addressLine2'),
        phone: field('phone'),
        isrCode: field('isrCode') || null,
        sapCode: field('sapCode') || null,
        // The edit form submits `isActive` as a checkbox: checked sends 'on',
        // unchecked omits the field entirely.
        isActive: field('isActive') === 'on' || field('isActive') === 'true',
    });

    // Editing from the manage page: swap the refreshed details panel in place.
    if (field('variant') === 'details' && updated) {
        return renderAccountDetails(c, updated);
    }

    return renderAccountList(c, distributorAccountId, filters);
});

/**
 * Soft-delete an account.
 *
 * Invoked via HTMX (`hx-delete`) from the account item's delete action. The
 * response is the refreshed account list, so the removed item disappears.
 */
accountsRouter.delete('/:id', async (c) => {
    const distributorAccountId = c.get('accountId');
    const filters = parseListQuery(c.req.query());
    const id = c.req.param('id');

    await deleteAccount(id);

    return renderAccountList(c, distributorAccountId, filters);
});

accountsRouter.get('/:id/manage', async (c) => {
    const id = c.req.param('id');
    const data = await getAccountData(id);
    return c.render(
        <>
            <DashboardHeader
                header={data.account.name}
                icon="ph:address-book"
            />
            <AccountPageToolbar />
            <AccountPage item={data} />

            {/* drawer components — add-hapistore only visible for dealer accounts */}
            {data.account.type === 'dealer' && (
                <AccountAddHapistoreForm parentId={data.account.id} />
            )}
        </>,
        { title: 'Account Manage' },
    );
});

export default accountsRouter;
