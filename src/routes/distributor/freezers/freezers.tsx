import { DashboardHeader } from '@components/DashboardHeader';
import { Pagination } from '@components/Pagination';
import { Hono } from 'hono';
import {
  FreezerAddForm,
  FreezerList,
  FreezerToolbar,
} from './_components/index';
import {
  createFreezer,
  deleteFreezer,
  listFreezers,
  NotFoundError,
  parseFreezerListQuery,
  updateFreezer,
  ValidationError,
} from './freezers.handler';

const freezerRouter = new Hono();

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

// Create a freezer unit for the logged-in distributor's own account.
// Returns the refreshed list fragment on success; a ValidationError
// becomes the JSON envelope `account-form.js` renders per-field.
freezerRouter.post('/', async (c) => {
  try {
    const body = (await c.req.parseBody()) as Record<string, string | string[]>;
    await createFreezer(c.get('accountId'), {
      model: field(body, 'model'),
      capacity: field(body, 'capacity'),
      brand: field(body, 'brand'),
      yearModel: field(body, 'yearModel'),
      barcode: field(body, 'barcode'),
    });
    // Newest first: show the freshly created freezer at the top of
    // page 1 (the default warehouse view includes brand-new units).
    return c.html(await freezerListWrap(c.get('accountId'), {}));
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

// Update one of the logged-in distributor's freezers. Barcode is
// immutable after creation; the handler rejects any change.
freezerRouter.put('/:id', async (c) => {
  try {
    const body = (await c.req.parseBody()) as Record<string, string | string[]>;
    await updateFreezer(c.get('accountId'), c.req.param('id'), {
      model: field(body, 'model'),
      capacity: field(body, 'capacity'),
      brand: field(body, 'brand'),
      yearModel: field(body, 'yearModel'),
      barcode: field(body, 'barcode'),
    });
    return c.html(await freezerListWrap(c.get('accountId'), c.req.query()));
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

freezerRouter.delete('/:id', async (c) => {
  const deleted = await deleteFreezer(c.get('accountId'), c.req.param('id'));
  if (!deleted) return c.json({ error: 'Freezer not found' }, 404);
  return c.html(await freezerListWrap(c.get('accountId'), c.req.query()));
});

export default freezerRouter;
