import { Hono } from 'hono';
import searchProducts from './product.search';
import fetchCartItems from './cart.items.fetch';
import submitOrder from './order.submit';
import searchOrders from './orders.search';

const routes = new Hono();

routes.post('/search-products', searchProducts);
routes.post('/fetch-cart-items', fetchCartItems);
routes.post('/submit-order', submitOrder);
routes.post('/search-orders', searchOrders);

export default routes;
