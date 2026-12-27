import { BackToTop } from '@components/BackToTop';
import { DashboardHeader } from '@components/DashboardHeader';
import { Pagination } from '@components/Pagination';
import { Hono } from 'hono';
import { UserAddForm, UserList, UserToolbar } from './_components/index';
import {
  createDistributorUser,
  deleteDistributorUser,
  listUsers,
  NotFoundError,
  parseUserListQuery,
  resetDistributorUserPassword,
  updateDistributorUser,
  ValidationError,
  type NewDistributorUser,
} from './users.handler';

const userRouter = new Hono();

const field = (
  body: Record<string, string | string[]>,
  name: string,
): string => {
  const value = body[name];
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
};

/** Card list + pagination fragment. Search, sort, page changes, and
 *  create responses all swap this one wrapper, so the controls can
 *  never go stale against the cards. */
const userListWrap = async (
  accountId: string,
  queryRaw: Record<string, string | string[]>,
) => {
  const { items, query, total, page, pageSize } = await listUsers(
    accountId,
    parseUserListQuery(queryRaw),
  );
  return (
    <div id="user-list-wrap">
      <UserList items={items} />
      <Pagination
        page={page}
        total={total}
        pageSize={pageSize}
        hrefFor={(targetPage) => {
          const params = new URLSearchParams();
          if (query.q) params.set('q', query.q);
          params.set('sort', `${query.sort}:${query.dir}`);
          params.set('page', String(targetPage));
          return `/distributor/users?${params.toString()}`;
        }}
        target="#user-list-wrap"
      />
    </div>
  );
};

userRouter.get('/', async (c) => {
  const wrap = await userListWrap(c.get('accountId'), c.req.query());

  if (c.req.header('HX-Request')) {
    return c.html(wrap);
  }

  const query = parseUserListQuery(c.req.query());
  return c.render(
    <>
      <DashboardHeader header="User Management" icon="ph:users" />
      <UserToolbar query={query} />
      {wrap}
      <BackToTop />

      {/* drawer components */}
      <UserAddForm />
    </>,
    { title: 'Users' },
  );
});

// "Create User for this Account": a new user record for the logged-in
// distributor's own account only, distributor-tier roles enforced
// server-side. Returns the refreshed list fragment on success; a
// ValidationError becomes the JSON envelope `account-form.js` renders
// per-field, and an out-of-scope account is a 404.
userRouter.post('/', async (c) => {
  try {
    const body = await c.req.parseBody();
    await createDistributorUser(c.get('accountId'), {
      firstName: field(body as Record<string, string | string[]>, 'firstName'),
      middleName:
        field(body as Record<string, string | string[]>, 'middleName') || null,
      lastName: field(body as Record<string, string | string[]>, 'lastName'),
      addressLine1: field(
        body as Record<string, string | string[]>,
        'addressLine1',
      ),
      addressLine2: field(
        body as Record<string, string | string[]>,
        'addressLine2',
      ),
      phone: field(body as Record<string, string | string[]>, 'phone'),
      username: field(body as Record<string, string | string[]>, 'username'),
      role: field(body as Record<string, string | string[]>, 'role'),
    });
    // Newest first: show the freshly created user at the top of page 1.
    return c.html(await userListWrap(c.get('accountId'), {}));
  } catch (err) {
    if (err instanceof ValidationError) {
      return c.json({ error: 'Validation failed', fields: err.fields }, 400);
    }
    if (err instanceof NotFoundError) {
      return c.json({ error: err.message }, 404);
    }
    throw err;
  }
});

// Edit one branch user, including its username (uniqueness checked
// server-side against other live users).
userRouter.put('/:userId', async (c) => {
  try {
    const body = (await c.req.parseBody()) as Record<string, string | string[]>;
    await updateDistributorUser(c.get('accountId'), c.req.param('userId'), {
      firstName: field(body, 'firstName'),
      middleName: field(body, 'middleName') || null,
      lastName: field(body, 'lastName'),
      addressLine1: field(body, 'addressLine1'),
      addressLine2: field(body, 'addressLine2'),
      phone: field(body, 'phone'),
      username: field(body, 'username'),
      role: field(body, 'role'),
      isActive: body.isActive === 'true' || body.isActive === 'on',
    });
    return c.html(await userListWrap(c.get('accountId'), c.req.query()));
  } catch (err) {
    if (err instanceof ValidationError) {
      return c.json({ error: 'Validation failed', fields: err.fields }, 400);
    }
    if (err instanceof NotFoundError) {
      return c.json({ error: err.message }, 404);
    }
    throw err;
  }
});

userRouter.delete('/:userId', async (c) => {
  const deleted = await deleteDistributorUser(
    c.get('accountId'),
    c.req.param('userId'),
  );
  if (!deleted) return c.json({ error: 'User not found' }, 404);
  return c.html(await userListWrap(c.get('accountId'), c.req.query()));
});

userRouter.post('/:userId/reset-password', async (c) => {
  const reset = await resetDistributorUserPassword(
    c.get('accountId'),
    c.req.param('userId'),
  );
  if (!reset) return c.json({ error: 'User not found' }, 404);
  return c.html(await userListWrap(c.get('accountId'), c.req.query()));
});

export default userRouter;
