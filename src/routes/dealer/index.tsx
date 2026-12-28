import { Hono } from 'hono';
import api from './api';
import { Home, Cart, Scan, Orders } from './pages';

const routes = new Hono();

routes.route('/api', api);

routes.get('/', async (c) => {
  return c.render(<Home />, { title: 'Dealer | Home' });
});

routes.get('/cart', async (c) => {
  return c.render(<Cart />, { title: 'Dealer | Cart' });
});

routes.get('/scan', async (c) => {
  return c.render(<Scan />, { title: 'Dealer | Scan' });
});

routes.get('/orders', async (c) => {
  return c.render(<Orders />, { title: 'Dealer | Orders' });
});

export default routes;
