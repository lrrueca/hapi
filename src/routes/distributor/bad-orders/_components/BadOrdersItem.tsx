import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { BadOrderWithAccount } from '../badOrders.handler';

export const BadOrdersItem: FC<{ item: BadOrderWithAccount }> = ({ item }) => {
  const { order, account } = item;
  const itemCount = order.orderItems.reduce(
    (total, lineItem) => total + lineItem.quantity,
    0,
  );

  return (
    <li class="item-row">
      <div class="item-body">
        <div>
          <div class="item-label item-label-id">Id: {order.id}</div>
          <div class="item-value item-value-highlight">
            {order.orderBy.name}
          </div>
          <div class="item-value">{_.startCase(account?.type ?? '')}</div>
          <div class="item-label">Order Date:</div>
          <div class="item-value">{String(order.orderDate)}</div>
          <div class="item-label">Delivery Date:</div>
          <div class="item-value">
            {order.deliveryDate ? String(order.deliveryDate) : '—'}
          </div>
          <div class="item-label">Status:</div>
          <div class="item-value">{_.startCase(order.orderStatus)}</div>
        </div>
        <div>
          <div class="item-label">Phone:</div>
          <div class="item-value">{account?.phone}</div>
          <div class="item-label">Address:</div>
          <div class="item-value">{account?.addressLine1}</div>
          <div class="item-value">{account?.addressLine2}</div>
          <div class="item-label">Items:</div>
          <div class="item-value">
            {`${order.orderItems.length} Products / ${itemCount} Units`}
          </div>
          <div class="item-label">Total:</div>
          <div class="item-value">₱{order.total.toLocaleString()}</div>
        </div>
      </div>
      <div class="item-actions">
        <a
          href={`/distributor/bad-orders/${order.id}`}
          class="tooltip"
          data-tip="View Details"
        >
          <Icon icon="ph:eye" />
        </a>
        <span>
          <button class="tooltip" data-tip="Delete">
            <Icon icon="ph:eraser" />
          </button>
        </span>
      </div>
    </li>
  );
};
