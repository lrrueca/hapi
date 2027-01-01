import { DashboardHeader } from '@components/DashboardHeader';
import { Pagination } from '@components/Pagination';
import { Hono } from 'hono';
import { CabconAddForm, CabconList, CabconToolbar } from './_components/index';
import {
  createCabcon,
  deleteCabcon,
  listCabcons,
  NotFoundError,
  parseCabconListQuery,
  updateCabcon,
  ValidationError,
} from './cabcon.handler';

const cabconRouter = new Hono();

const field = (
  body: Record<string, string | string[]>,
  name: string,
): string => {
  const value = body[name];
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
};

/** Card list + pagination fragment. Search, sort, filter, and page
 *  changes all swap this one wrapper, so the controls can never go
 *  stale against the cards. */
const cabconListWrap = async (
  accountId: string,
  queryRaw: Record<string, string | string[]>,
) => {
  const { items, query, total, page, pageSize } = await listCabcons(
    accountId,
    parseCabconListQuery(queryRaw),
  );
  return (
    <div id="cabcon-list-wrap">
      <CabconList items={items} />
      <Pagination
        page={page}
        total={total}
        pageSize={pageSize}
        hrefFor={(targetPage) => {
          const params = new URLSearchParams();
          if (query.q) params.set('q', query.q);
          params.set('status', query.status);
          params.set('sort', `${query.sort}:${query.dir}`);
          params.set('page', String(targetPage));
          return `/distributor/cabcon/code?${params.toString()}`;
        }}
        target="#cabcon-list-wrap"
      />
    </div>
  );
};

cabconRouter.get('/', async (c) => {
  const wrap = await cabconListWrap(c.get('accountId'), c.req.query());

  if (c.req.header('HX-Request')) {
    return c.html(wrap);
  }

  const query = parseCabconListQuery(c.req.query());
  return c.render(
    <>
      <DashboardHeader header="Cabcon Management" icon="ph:barcode" />
      <CabconToolbar query={query} />
      {wrap}
      {/* drawer components */}
      <CabconAddForm />
    </>,
    { title: 'Cabcon Code' },
  );
});

// Create a cabcon code for the logged-in distributor's own account.
// Returns the refreshed list fragment on success; a ValidationError
// becomes the JSON envelope `account-form.js` renders per-field.
cabconRouter.post('/', async (c) => {
  try {
    const body = (await c.req.parseBody()) as Record<string, string | string[]>;
    await createCabcon(c.get('accountId'), {
      codeMonth: field(body, 'codeMonth'),
      status: field(body, 'status'),
      startDate: field(body, 'startDate'),
      endDate: field(body, 'endDate'),
    });
    // Newest first: show the freshly created code at the top of
    // page 1 (the default view includes every status).
    return c.html(await cabconListWrap(c.get('accountId'), {}));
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

// Update one of the logged-in distributor's cabcon codes. The
// codeMonth stays editable; uniqueness is enforced server-side.
cabconRouter.put('/:id', async (c) => {
  try {
    const body = (await c.req.parseBody()) as Record<string, string | string[]>;
    await updateCabcon(c.get('accountId'), c.req.param('id'), {
      codeMonth: field(body, 'codeMonth'),
      status: field(body, 'status'),
      startDate: field(body, 'startDate'),
      endDate: field(body, 'endDate'),
    });
    return c.html(await cabconListWrap(c.get('accountId'), c.req.query()));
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

cabconRouter.delete('/:id', async (c) => {
  const deleted = await deleteCabcon(c.get('accountId'), c.req.param('id'));
  if (!deleted) return c.json({ error: 'Cabcon not found' }, 404);
  return c.html(await cabconListWrap(c.get('accountId'), c.req.query()));
});

export default cabconRouter;
