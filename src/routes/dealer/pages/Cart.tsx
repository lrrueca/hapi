import Layout from '../components/Layout';
import OrderItem from '../components/Cart/OrderItem';
import Loading from '../components/Loading';
import OrderSummary from '../components/Cart/OrderSummary';

const Cart = () => {
  return (
    <Layout>
      <div x-init="$store.cart.fetchItems()">
        <div class="mb-4 font-medium">My Cart</div>
        <template x-if="!$store.cart.loading">
          <div>
            <div class="mb-4 flex flex-col gap-4 lg:flex-row">
              <div class="space-y-4 lg:w-2/3">
                <template x-for="item in $store.cart.items" key="item.id">
                  <OrderItem />
                </template>
              </div>
              <div class="shrink">
                <OrderSummary />
              </div>
            </div>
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
