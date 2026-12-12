import { Hono } from 'hono';
import searchProducts from './product.search';
import fetchCartItems from './cart.items.fetch';

const routes = new Hono();

routes.post('/search-products', searchProducts);
routes.post('/fetch-cart-items', fetchCartItems);

export default routes;
