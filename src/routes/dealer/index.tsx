import { Hono } from 'hono';
import { Home, Cart } from './pages';
import api from './api';

const routes = new Hono();

routes.route('/api', api);

routes.get('/', async (c) => {
    return c.render(<Home />, { title: 'Dealer | Home' });
});

routes.get('/cart', async (c) => {
    return c.render(<Cart />, { title: 'Dealer | Cart' });
});

export default routes;
