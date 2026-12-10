import { Hono } from 'hono';
import searchProducts from './product.search';

const routes = new Hono();

routes.post('/search-products', searchProducts);

export default routes;
