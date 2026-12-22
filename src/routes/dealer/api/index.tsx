import { Hono } from 'hono';
import searchProducts from './product.search';
import fetchCartItems from './cart.items.fetch';
import submitOrder from './order.submit';

const routes = new Hono();

routes.post('/search-products', searchProducts);
routes.post('/fetch-cart-items', fetchCartItems);
routes.post('/submit-order', submitOrder);

export default routes;
