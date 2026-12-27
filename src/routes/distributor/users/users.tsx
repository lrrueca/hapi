import { DashboardHeader } from '@components/DashboardHeader';
import { Hono, type Context } from 'hono';

import { NotFoundError, ValidationError } from '@lib/users/errors';
import { createDistributorUser } from '@lib/users/users';
import { parseFields, parseUserListQuery } from './_helpers/query';
import { listUsers } from './users.handler';
import { UserAddForm, UserList, UserToolbar } from './_components/index';

const usersRouter = new Hono();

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
 * Render the toolbar + card-list fragment for HTMX swaps (search, sort,
 * create). Both halves refresh together so the search input, sort select,
 * and hidden params never go stale. The drawers are siblings of
 * `#users-content`, so an `outerHTML` swap is safe.
 */
const renderUsersContent = async (c: Context) => {
  const { items, query } = await listUsers(
    c.get('accountId'),
    parseUserListQuery(c.req.query()),
  );
  return c.html(
    <div id="users-content">
      <UserToolbar query={query} />
      <UserList items={items} />
    </div>,
  );
};

usersRouter.get('/', async (c) => {
  // HTMX refreshes (search / sort) get just the content fragment, so the
  // swap targets `#users-content` without replacing the page (and
  // without duplicating the toolbar form).
  if (c.req.header('HX-Request')) {
    return renderUsersContent(c);
  }
  const { items, query } = await listUsers(
    c.get('accountId'),
    parseUserListQuery(c.req.query()),
  );

  return c.render(
    <>
      <DashboardHeader header="User Management" icon="ph:users" />
      <div id="users-content">
        <UserToolbar query={query} />
        <UserList items={items} />
      </div>

      {/* drawer components */}
      <UserAddForm />
    </>,
    { title: 'Users' },
  );
});

/**
 * Create a user on the logged-in distributor's own account.
 *
 * The target is always the session account; no `accountId` is accepted
 * from the client, so a forged request cannot attach a user to another
 * account. The handler creates the `user` and its `access` link in one
 * transaction and falls back to the backend default password.
 */
usersRouter.post('/', async (c) => {
  const { field } = await parseFields(c);
  try {
    await createDistributorUser(c.get('accountId'), {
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
  return renderUsersContent(c);
});

export default usersRouter;
