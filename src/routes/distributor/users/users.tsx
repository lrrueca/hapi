import { DashboardHeader } from '@components/DashboardHeader';
import { Hono } from 'hono';
import {
  Pagination,
  UserAddForm,
  UserList,
  UserToolbar,
} from './_components/index';
import { listUsers, parseUserListQuery } from './users.handler';

const userRouter = new Hono();

userRouter.get('/', async (c) => {
  const { items, query } = await listUsers(
    c.get('accountId'),
    parseUserListQuery(c.req.query()),
  );
  // HTMX refreshes from the filter dialog get just the card list
  // fragment, so the swap replaces `ul.user-list` only and the dialog
  // (a sibling) stays intact.
  if (c.req.header('HX-Request')) {
    return c.html(<UserList items={items} />);
  }
  return c.render(
    <>
      <DashboardHeader header="User Management" icon="ph:users" />
      <UserToolbar query={query} />
      <UserList items={items} />
      <Pagination />

      {/* drawer components */}
      <UserAddForm />
    </>,
    { title: 'Users' },
  );
});

export default userRouter;
