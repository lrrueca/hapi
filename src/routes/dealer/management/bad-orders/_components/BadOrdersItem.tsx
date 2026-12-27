import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { BadOrderWithAccount } from '../badOrders.handler';
import { BadOrderStatusBadge } from './BadOrderStatusBadge';

export const BadOrdersItem: FC<{ item: BadOrderWithAccount }> = ({ item }) => {
    const { order, account } = item;
    const itemCount = order.orderItems.reduce(
        (total, lineItem) => total + lineItem.quantity,
        0,
    );

    return (
        <li class="order-item">
            <div class="wrapper">
                <div>
                    <div class="list-label border-none">Order Date:</div>
                    <div>{String(order.orderDate)}</div>
                    <div class="list-label-id">Id: {order.id}</div>
                    <div class="value-highlight">{order.orderBy.name}</div>

                    <div class="flex flex-row gap-2 border-t border-gray-200">
                        <span class="basis-1/2">
                            <div class="list-label border-none">Status:</div>
                            <BadOrderStatusBadge status={order.orderStatus} />
                        </span>
                        <span class="basis-1/2">
                            <div class="list-label border-none">Account Type:</div>
                            <div>{_.startCase(account?.type ?? '')}</div>
                        </span>
                    </div>
                </div>
                <div>
                    <div class="list-label">Items:</div>
                    <div>{`${order.orderItems.length} Products / ${itemCount} Units`}</div>
                    <div class="list-label">Delivery Date:</div>
                    <div>
                        {order.deliveryDate ? String(order.deliveryDate) : '—'}
                    </div>
                    <div class="list-label">Total:</div>
                    <div class="value-highlight">
                        ₱{order.total.toLocaleString()}
                    </div>
                </div>
            </div>
            <div class="actions">
                <a
                    href={`/dealer/management/bad-orders/${order.id}`}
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
