import Layout from '../components/Layout';
import CartItem from '../components/Cart/CartItem';
import Status from '../components/Status';
import OrderSummary from '../components/Cart/OrderSummary';

const Cart = () => {
  return (
    <Layout>
      <div x-init="$store.cart.fetchItems()">
        <div class="mb-4 text-2xl font-medium">My Cart</div>
        <template x-if="$store.status.isIdle()">
          <div>
            <div class="mb-4 flex flex-col gap-4 lg:flex-row">
              <div class="space-y-4 lg:w-2/3">
                <template x-for="item in $store.cart.items" key="item.id">
                  <CartItem />
                </template>
              </div>
              <div class="min-w-xs">
                <OrderSummary />
              </div>
            </div>
          </div>
        </template>
        <Status />
      </div>
    </Layout>
  );
};

export default Cart;
