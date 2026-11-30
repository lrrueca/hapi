import { Hono } from 'hono';
import Home from './pages/Home';
import Cart from './pages/Cart';

const routes = new Hono();

routes.get('/', async (c) => {
    return c.render(<Home />, { title: 'Dealer | Home' });
});

routes.get('/cart', async (c) => {
    return c.render(<Cart />, { title: 'Dealer | Cart' });
});

export default routes;
