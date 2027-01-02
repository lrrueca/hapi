import { AccountSelect } from '@components/AccountSelect';
import { LoginPage } from '@components/LoginPage';
import { NotFoundPage } from '@components/NotFoundPage';
import { serveStatic } from '@hono/node-server/serve-static';
import { Hono } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';

import { getUserAccounts, login, signToken } from '@lib/auth.js';
import { accountMiddleware, authMiddleware } from '@lib/auth.middleware';
import { renderer } from './renderer';

import dealerRouter from './routes/dealer';
import dealerManagementRouter from './routes/dealer/management/dealerManagement';
import distributorRouter from './routes/distributor/distributor';

const app = new Hono<HonoEnv>();
const AUTH_STRICT = process.env.AUTH_STRICT === 'true';

app.use('/static/*', serveStatic({ root: './public' }));
app.use('*', renderer);

// htmx fragment responses must not be decorated with the Vite dev
// client: @hono/vite-dev-server injects
// `<script>import("/@vite/client")</script>` into every text/html
// response, and htmx 4 executes scripts found in fragments, which
// reloads the page and wipes DOM-only state (e.g. the deployment
// draft list). htmx parses response.text() regardless of content
// type, so serve HX-Request responses as text/plain; full-page
// loads keep text/html (and HMR).
app.use('*', async (c, next) => {
  await next();
  if (
    c.req.header('HX-Request') &&
    c.res.headers.get('content-type')?.startsWith('text/html')
  ) {
    c.res.headers.set('Content-Type', 'text/plain; charset=UTF-8');
  }
});

app.notFound((c) => {
  c.status(404);
  return c.render(<NotFoundPage />, { title: 'Not Found' });
});

// ─── Login page ────────────────────────────────────────────────────────

/**
 * Resolve the post-login landing route for an account type.
 * Falls back to '/' for unknown types.
 */
const getRedirectForType = (type: string): string => {
  switch (type) {
    case 'distributor':
      return '/distributor/dashboard';
    case 'dealer':
      return '/dealer';
    case 'direct-store':
      return '/direct-store';
    case 'hapistore':
      return '/hapistore';
    default:
      return '/';
  }
};

app.get('/', async (c) => {
  // If already logged in with an account, redirect to that account's landing page
  const token = getCookie(c, 'token');
  if (token) {
    const { verifyToken } = await import('@lib/auth.js');
    const payload = await verifyToken(token);
    if (payload?.accountId) {
      const { getAccountById } = await import('@lib/auth.js');
      const account = await getAccountById(payload.accountId);
      if (account) {
        return c.redirect(getRedirectForType(account.type));
      }
    }
  }

  return c.render(<LoginPage />, { title: 'Login' });
});

// ─── Auth routes ───────────────────────────────────────────────────────

app.post('/login', async (c) => {
  const body = await c.req.parseBody();
  const username = body.username as string;
  const password = body.password as string;

  const result = await login(username, password);

  if (!result) {
    return c.render(<LoginPage error="Invalid credentials" />, {
      title: 'Login',
    });
  }

  // Sign JWT with userId only — accountId set after selection
  const token = await signToken(result.id);
  setCookie(c, 'token', token, {
    httpOnly: true,
    path: '/',
    sameSite: 'Lax',
    secure: AUTH_STRICT,
    maxAge: AUTH_STRICT ? 86400 : undefined,
  });

  // Fetch user's accounts
  const accounts = await getUserAccounts(result.id);

  if (accounts.length === 0) {
    return c.render(
      <LoginPage error="No accounts assigned. Contact your administrator." />,
      { title: 'Login' },
    );
  }

  return c.render(<AccountSelect accounts={accounts} />, {
    title: 'Select Account',
  });
});

// Account selection: JWT only (no accountId required yet)
app.use('/login/select-account', authMiddleware);

app.get('/login/select-account', async (c) => {
  const userId = c.get('userId');
  const accounts = await getUserAccounts(userId);

  if (accounts.length === 0) {
    deleteCookie(c, 'token');
    return c.redirect('/');
  }

  return c.render(<AccountSelect accounts={accounts} />, {
    title: 'Select Account',
  });
});

app.post('/login/select-account', async (c) => {
  const body = await c.req.parseBody();
  const userId = c.get('userId');
  const selectedAccountId = body.accountId as string;

  // Verify the selected account belongs to this user
  const accounts = await getUserAccounts(userId);
  const selected = accounts.find((a) => a.id === selectedAccountId);

  if (!selected) {
    return c.render(<LoginPage error="Invalid account selection" />, {
      title: 'Login',
    });
  }

  // Re-sign JWT with accountId included
  const token = await signToken(userId, selected.id);
  setCookie(c, 'token', token, {
    httpOnly: true,
    path: '/',
    sameSite: 'Lax',
    secure: AUTH_STRICT,
    maxAge: AUTH_STRICT ? 86400 : undefined,
  });

  // Redirect based on account type
  return c.redirect(getRedirectForType(selected.type));
});

app.all('/logout', async (c) => {
  deleteCookie(c, 'token');
  return c.redirect('/');
});

// ─── Protected routes ──────────────────────────────────────────────────

app.use('/distributor/*', authMiddleware, accountMiddleware);
app.use('/dealer/*', authMiddleware, accountMiddleware);

app.route('/distributor', distributorRouter);
app.route('/dealer', dealerRouter);
app.route('/dealer/management', dealerManagementRouter);

export default app;
