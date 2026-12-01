import type { FC } from 'hono/jsx';
import Layout from '../components/Layout';
import OrderItem from '../components/Cart/OrderItem';
import OrderSummary from '../components/Cart/OrderSummary';

const Cart: FC = () => {
    return (
        <Layout>
            <div class="mb-4 font-medium">My Cart</div>
            <div class="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                <OrderItem />
                <OrderItem />
                <OrderItem />
                <OrderItem />
            </div>
            <OrderSummary total={1485} />
        </Layout>
    );
};

export default Cart;
