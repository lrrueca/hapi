import { Hono } from 'hono';
import { jsxRenderer } from 'hono/jsx-renderer';
import { getAllAsync } from './handlers/home.handler';
import Home from './pages/Home';

const router = new Hono();

router.get('/', async (c) => {
    const data = await getAllAsync();

    return c.render(<Home />, { title: 'Dealer | Home' });
});

export default router;
