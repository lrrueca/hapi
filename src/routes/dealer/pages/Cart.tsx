import Layout from '../components/Layout';
import OrderItem from '../components/Cart/OrderItem';
import OrderSummary from '../components/Cart/OrderSummary';
import Loading from '../components/Loading';

const Cart = () => {
    return (
        <Layout>
            <div x-init="$store.cart.fetchItems()">
                <div class="mb-4 font-medium">My Cart</div>
                <template x-if="!$store.cart.loading">
                    <div>
                        <div class="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                            <template
                                x-for="item in $store.cart.items"
                                key="item.id"
                            >
                                <OrderItem />
                            </template>
                        </div>
                        <OrderSummary />
                    </div>
                </template>
                <Loading
                    show="$store.cart.loading"
                    message="Loading cart items. Please wait..."
                />
            </div>
        </Layout>
    );
};

export default Cart;
