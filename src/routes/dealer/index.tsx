import { Hono } from 'hono';
import Home from './Home';

const routes = new Hono();

routes.get('/', async (c) => {
    return c.render(<Home />, { title: 'Dealer | Home' });
});

export default routes;
