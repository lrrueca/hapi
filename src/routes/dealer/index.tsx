import { Hono } from 'hono';
import { getAllAsync } from './handlers/home.handler';
import Home from './pages/Home';

const routes = new Hono();

routes.get('/', async (c) => {
    const data = await getAllAsync();

    return c.render(<Home data={data} />, { title: 'Dealer | Home' });
});

export default routes;
