import { DashboardHeader } from '@components/DashboardHeader';
import { Pagination } from '@components/Pagination';
import { Hono } from 'hono';
import {
  FreezerAddForm,
  FreezerList,
  FreezerToolbar,
} from './_components/index';
import { listFreezers, parseFreezerListQuery } from './freezers.handler';

const freezerRouter = new Hono();

/** Card list + pagination fragment. Search, sort, filter, and page
 *  changes all swap this one wrapper, so the controls can never go
 *  stale against the cards. */
const freezerListWrap = async (
  accountId: string,
  queryRaw: Record<string, string | string[]>,
) => {
  const { items, query, total, page, pageSize } = await listFreezers(
    accountId,
    parseFreezerListQuery(queryRaw),
  );
  return (
    <div id="freezer-list-wrap">
      <FreezerList items={items} />
      <Pagination
        page={page}
        total={total}
        pageSize={pageSize}
        hrefFor={(targetPage) => {
          const params = new URLSearchParams();
          if (query.q) params.set('q', query.q);
          params.set('deploymentStatus', query.deploymentStatus);
          if (query.model) params.set('model', query.model);
          if (query.brand) params.set('brand', query.brand);
          if (query.capacity) params.set('capacity', query.capacity);
          if (query.yearModel) params.set('yearModel', query.yearModel);
          params.set('sort', `${query.sort}:${query.dir}`);
          params.set('page', String(targetPage));
          return `/distributor/freezers?${params.toString()}`;
        }}
        target="#freezer-list-wrap"
      />
    </div>
  );
};

freezerRouter.get('/', async (c) => {
  const wrap = await freezerListWrap(c.get('accountId'), c.req.query());

  if (c.req.header('HX-Request')) {
    return c.html(wrap);
  }

  const query = parseFreezerListQuery(c.req.query());
  return c.render(
    <>
      <DashboardHeader header="Freezer Management" freezerIcon />
      <FreezerToolbar query={query} />
      {wrap}
      {/* drawer components */}
      <FreezerAddForm />
    </>,
    { title: 'Freezers' },
  );
});

export default freezerRouter;
