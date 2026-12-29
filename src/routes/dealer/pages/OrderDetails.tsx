import type { FC } from 'hono/jsx';
import Layout from '../components/Layout';
import _ from 'lodash';

const formatDate = (date: Date | string | null) => {
  if (_.isNil(date)) {
    return null;
  }

  if (typeof date === 'string') {
    date = new Date(date);
  }

  return new Intl.DateTimeFormat('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: 'numeric',
  })
    .format(date)
    .replaceAll('/', '-');
};

const formatPrice = (price?: string | number | null) => {
  if (_.isNil(price)) {
    return null;
  }

  const formatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  });

  return formatter.format(Number(price));
};

const OrderItem: FC<{ orderItem: Json }> = ({ orderItem }) => {
  return (
    <li class="list-row px-0">
      {/* Product image */}
      <div>
        <figure class="relative h-full w-full">
          <img
            src={orderItem.product.variation.imageUrl}
            alt="Product"
            class="w-16 object-contain"
            onerror="
              this.onerror = null;
              this.src = '/Selecta_2003.svg';
              this.classList.add('p-2');
            "
          />
        </figure>
      </div>

      {/* Product name and details */}
      <div class="space-y-1">
        <div>{orderItem.product.name}</div>
        <div class="text-xs font-semibold opacity-60">
          {`${orderItem.product.variation.weight}${orderItem.product.variation.weightUnit} ${_.upperFirst(orderItem.product.variation.packaging)}`}
        </div>
        <div class="text-xs font-semibold opacity-60">
          {orderItem.quantity} × {orderItem.product.variation.price}
        </div>
      </div>

      {/* Item subtotal */}
      <div>{formatPrice(orderItem.subtotal)}</div>
    </li>
  );
};

const Overview: FC<{ order: Json }> = ({ order }) => {
  return (
    <div class="flex items-start justify-between">
      {/* Order status */}
      <div className="flex flex-col">
        <div class="text-xs text-gray-400">Status</div>
        <div class="text-sm">{order.orderStatus}</div>
      </div>

      {/* Item count */}
      <div className="flex flex-col">
        <div class="text-xs text-gray-400">Items</div>
        <div class="text-sm">{order.orderItems.length}</div>
      </div>

      {/* Delivery date */}
      <div className="flex flex-col">
        <div class="text-xs text-gray-400">Delivery date</div>
        <div class="text-sm">{order.deliveryDate ?? 'N/A'}</div>
      </div>

      {/* Date created */}
      <div className="flex flex-col">
        <div class="text-xs text-gray-400">Date created</div>
        <div class="text-sm">{formatDate(order.createdAt)}</div>
      </div>
    </div>
  );
};

const SummaryItem: FC<{ orderItem: Json }> = ({ orderItem }) => {
  return (
    <div class="py-4 last:pb-4 first-of-type:pt-0">
      <p class="mb-1 text-sm leading-relaxed font-medium">
        {orderItem.product.name}
      </p>

      <div class="flex items-center justify-between text-sm">
        <span class="text-base-content/60">
          {orderItem.quantity} × {orderItem.product.variation.price}
        </span>

        <span class="font-medium">{formatPrice(orderItem.subtotal)}</span>
      </div>
    </div>
  );
};

const OrderSummary: FC<{ order: Json }> = ({ order }) => {
  const orderSubtotal = _.reduce(
    order.orderItems,
    (acc, item) => {
      return acc + item.subtotal;
    },
    0,
  );

  return (
    <div class="bg-base-100 rounded border border-zinc-200 p-4 lg:w-1/3">
      <div class="mb-4 text-xs tracking-wide opacity-60">Order Summary</div>

      {/* Order items */}
      <div class="divide-base-300 flex flex-col divide-y">
        {_.map(order.orderItems, (item) => {
          return <SummaryItem orderItem={item} />;
        })}
      </div>

      {/* Price Breakdown */}
      <div class="border-base-300 space-y-1 border-t py-4">
        <div class="flex justify-between text-sm">
          <span class="text-base-content/70">Subtotal</span>
          <span>{formatPrice(orderSubtotal)}</span>
        </div>

        <div class="flex justify-between text-sm">
          <span class="text-base-content/70">Delivery Fee</span>
          <span class="text-base-content/50">Not applicable</span>
        </div>
      </div>

      {/* Total */}
      <div class="border-base-300 mt-1 border-t pt-4">
        <div class="flex items-center justify-between">
          <span class="text-base font-semibold">Total</span>
          <span class="text-xl font-bold" x-text="$store.cart.getCartTotal()">
            {formatPrice(order.total)}
          </span>
        </div>
      </div>
    </div>
  );
};

const OrderDetails: FC<{ order: Json }> = async ({ order }) => {
  return (
    <Layout>
      <div class="space-y-4">
        <div class="flex flex-col">
          <div class="text-xs text-gray-400">Order ID</div>
          <div>{order.id}</div>
        </div>
        <div class="mb-6 max-w-100">
          <Overview order={order} />
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          {/* Order items */}
          <div class="bg-base-100 rounded border border-gray-200 p-4 lg:w-2/3">
            <ul class="list">
              <li class="text-xs tracking-wide opacity-60">Order Items</li>
              {_.map(order.orderItems, (item) => {
                return <OrderItem orderItem={item} />;
              })}
            </ul>
          </div>

          {/* Order summary */}
          <OrderSummary order={order} />
        </div>
      </div>
    </Layout>
  );
};

export default OrderDetails;
