import { BackToTop } from '@components/BackToTop';
import { DashboardHeader } from '@components/DashboardHeader';
import { Pagination } from '@components/Pagination';
import { Hono, type Context } from 'hono';
import {
  AccountAddForm,
  AccountAddHapistoreForm,
  AccountDetails,
  AccountList,
  AccountPage,
  AccountPageToolbar,
  AccountToolbar,
  UserList,
} from './_components/index';

import { PAGE_SIZE } from '@lib/config/pagination.config';
import {
  NotFoundError,
  ValidationError,
  createAccount,
  createAccountUser,
  createHapistore,
  deleteAccount,
  deleteAccountUser,
  getAccountUsers,
  getAllAccounts,
  getAccountData,
  resetAccountUserPassword,
  updateAccount,
  updateAccountUser,
} from './accounts.handler';

import {
  buildQuery,
  parseFields,
  parseListQuery,
  type AccountListQuery,
} from './_helpers';

const accountsRouter = new Hono();

/**
 * Map a handler error onto an HTTP response.
 *
 * - `ValidationError` → **400** with the per-field messages, so the form can
 *   show what to correct instead of the user staring at a generic failure.
 * - `NotFoundError` → **404**, which also covers "exists, but not in your
 *   branch" (we do not confirm another branch's accounts exist).
 *
 * Anything else is left to bubble up as a 500.
 */
const handleError = (c: Context, err: unknown): Response | undefined => {
  if (err instanceof ValidationError) {
    return c.json({ error: err.message, fields: err.fields }, 400);
  }
  if (err instanceof NotFoundError) {
    return c.json({ error: err.message }, 404);
  }
  return undefined;
};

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
      <AccountList items={result.items} />
      <Pagination
        page={result.page}
        total={result.total}
        pageSize={PAGE_SIZE}
        hrefFor={(targetPage) => {
          const params = new URLSearchParams(query.replace(/^\?/, ''));
          params.set('page', String(targetPage));
          return `/distributor/accounts?${params.toString()}`;
        }}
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
      <DashboardHeader header="Account Management" icon="ph:address-book" />
      <AccountToolbar filters={filters} />
      <AccountList items={result.items} />
      <Pagination
        page={result.page}
        total={result.total}
        pageSize={PAGE_SIZE}
        hrefFor={(targetPage) => {
          const params = new URLSearchParams(query.replace(/^\?/, ''));
          params.set('page', String(targetPage));
          return `/distributor/accounts?${params.toString()}`;
        }}
      />

      {/* drawer components */}
      <AccountAddForm />
      <BackToTop />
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

  try {
    await createAccount(distributorAccountId, {
      type: field('type'),
      name: field('name'),
      addressLine1: field('addressLine1'),
      addressLine2: field('addressLine2'),
      phone: field('phone'),
      isrCode: field('isrCode') || null,
      sapCode: field('sapCode') || null,
    });
  } catch (err) {
    const response = handleError(c, err);
    if (response) return response;
    throw err;
  }

  return renderAccountList(c, distributorAccountId, filters);
});

/**
 * Create a new hapistore account under a dealer.
 *
 * The form posts to this route via HTMX (`hx-post`); on success the response
 * is the refreshed manage page (`AccountPage`) swapped into `#account-page`,
 * so the new hapistore's context is visible without a full navigation. The
 * dealer (`:parentId`) is verified to belong to the distributor's branch
 * before insert. The account type is forced to "hapistore".
 */
accountsRouter.post('/:parentId/hapistore', async (c) => {
  const distributorAccountId = c.get('accountId');
  const parentId = c.req.param('parentId');
  const { field } = await parseFields(c);

  try {
    await createHapistore(distributorAccountId, parentId, {
      name: field('name'),
      addressLine1: field('addressLine1'),
      addressLine2: field('addressLine2'),
      phone: field('phone'),
      isrCode: field('isrCode') || null,
      sapCode: field('sapCode') || null,
    });
    const data = await getAccountData(distributorAccountId, parentId);
    if (!data) {
      return c.json({ error: 'Account not found' }, 404);
    }
    return c.html(<AccountPage item={data} />);
  } catch (err) {
    const response = handleError(c, err);
    if (response) return response;
    throw err;
  }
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
 * Update an existing account from the manage page's edit drawer. The
 * response is the refreshed `#account-details-<accountId>` fragment, swapped
 * into the details panel so the edit is visible immediately without leaving
 * the page.
 */
accountsRouter.put('/:id', async (c) => {
  const distributorAccountId = c.get('accountId');
  const id = c.req.param('id');
  const { field } = await parseFields(c);

  let updated;
  try {
    updated = await updateAccount(distributorAccountId, id, {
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
  } catch (err) {
    const response = handleError(c, err);
    if (response) return response;
    throw err;
  }

  // The target was not in this branch (or is already deleted). The handler
  // matched no row, so there is nothing to swap back in.
  if (!updated) {
    return c.json({ error: `Account not found: ${id}` }, 404);
  }

  return renderAccountDetails(c, updated);
});

/**
 * Soft-delete an account.
 *
 * Invoked via HTMX (`hx-delete`) from the details panel's delete action on
 * the manage page.
 *
 * From the manage page the caller sends `variant=details`; there is no list on
 * that page, so the response navigates back to the list instead of swapping an
 * empty fragment into a `#account-list` that does not exist.
 */
accountsRouter.delete('/:id', async (c) => {
  const distributorAccountId = c.get('accountId');
  const filters = parseListQuery(c.req.query());
  const id = c.req.param('id');
  const { field } = await parseFields(c);

  let deleted: boolean;
  try {
    deleted = await deleteAccount(distributorAccountId, id);
  } catch (err) {
    const response = handleError(c, err);
    if (response) return response;
    throw err;
  }
  if (!deleted) {
    return c.json({ error: `Account not found: ${id}` }, 404);
  }

  // Coming from the manage page: there is no list to refresh, so leave the
  // page and return to the list where the row is gone. HTMX follows a 302
  // transparently and would swap the list page into `closest li` instead of
  // navigating, so tell HTMX to do a real navigation via HX-Redirect.
  // htmx 4 sends DELETE parameters in the query string, not the body,
  // so `variant` arrives via `c.req.query()` rather than parseBody().
  if (field('variant') === 'details' || c.req.query('variant') === 'details') {
    if (c.req.header('HX-Request')) {
      c.header('HX-Redirect', '/distributor/accounts');
      return c.body(null, 200);
    }
    return c.redirect('/distributor/accounts');
  }

  return renderAccountList(c, distributorAccountId, filters);
});

// ─── Manage-page users ────────────────────────────────────────────────

/**
 * Render the refreshed `#user-list` fragment for HTMX swaps from the
 * manage page's Users tab (create / edit / delete).
 */
const renderUserList = async (c: Context, accountId: string) => {
  const users = await getAccountUsers(accountId);
  const target = await getAccountByIdScoped(c, accountId);
  return c.html(
    <UserList
      accountId={accountId}
      accountType={target?.type ?? 'distributor'}
      items={users}
    />,
  );
};

const getAccountByIdScoped = async (
  c: Context,
  id: string,
): Promise<Account | undefined> => {
  try {
    const data = await getAccountData(c.get('accountId'), id);
    return data.account;
  } catch {
    return undefined;
  }
};

accountsRouter.post('/:id/users', async (c) => {
  const distributorAccountId = c.get('accountId');
  const accountId = c.req.param('id');
  const { field } = await parseFields(c);
  try {
    await createAccountUser(distributorAccountId, accountId, {
      firstName: field('firstName'),
      middleName: field('middleName') || null,
      lastName: field('lastName'),
      addressLine1: field('addressLine1'),
      addressLine2: field('addressLine2'),
      phone: field('phone'),
      username: field('username'),
      password: field('password'),
      role: field('role'),
    });
  } catch (err) {
    const response = handleError(c, err);
    if (response) return response;
    throw err;
  }
  return renderUserList(c, accountId);
});

accountsRouter.put('/:id/users/:userId', async (c) => {
  const distributorAccountId = c.get('accountId');
  const accountId = c.req.param('id');
  const userId = c.req.param('userId');
  const { field } = await parseFields(c);
  try {
    await updateAccountUser(distributorAccountId, accountId, userId, {
      firstName: field('firstName'),
      middleName: field('middleName') || null,
      lastName: field('lastName'),
      addressLine1: field('addressLine1'),
      addressLine2: field('addressLine2'),
      phone: field('phone'),
      username: field('username'),
      role: field('role'),
      isActive: field('isActive') === 'true',
    });
  } catch (err) {
    const response = handleError(c, err);
    if (response) return response;
    throw err;
  }
  return renderUserList(c, accountId);
});

accountsRouter.post('/:id/users/:userId/reset-password', async (c) => {
  const distributorAccountId = c.get('accountId');
  const accountId = c.req.param('id');
  const userId = c.req.param('userId');
  let reset: boolean;
  try {
    reset = await resetAccountUserPassword(
      distributorAccountId,
      accountId,
      userId,
    );
  } catch (err) {
    const response = handleError(c, err);
    if (response) return response;
    throw err;
  }
  if (!reset) {
    return c.json({ error: `User not found: ${userId}` }, 404);
  }
  return renderUserList(c, accountId);
});

accountsRouter.delete('/:id/users/:userId', async (c) => {
  const distributorAccountId = c.get('accountId');
  const accountId = c.req.param('id');
  const userId = c.req.param('userId');
  let deleted: boolean;
  try {
    deleted = await deleteAccountUser(distributorAccountId, accountId, userId);
  } catch (err) {
    const response = handleError(c, err);
    if (response) return response;
    throw err;
  }
  if (!deleted) {
    return c.json({ error: `User not found: ${userId}` }, 404);
  }
  return renderUserList(c, accountId);
});

accountsRouter.get('/:id/manage', async (c) => {
  const distributorAccountId = c.get('accountId');
  const id = c.req.param('id');

  let data;
  try {
    data = await getAccountData(distributorAccountId, id);
  } catch (err) {
    const response = handleError(c, err);
    if (response) return response;
    throw err;
  }

  return c.render(
    <>
      <DashboardHeader header={data.account.name} icon="ph:address-book" />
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
