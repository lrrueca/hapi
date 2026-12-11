import type { FC } from 'hono/jsx';
import type { OrderWithAccount } from '../orders.handler';
import { OrdersItem } from './OrdersItem';

export const OrdersList: FC<{ items: OrderWithAccount[] }> = ({ items }) => {
    if (items.length === 0) {
        return (
            <div class="p-4 text-center text-sm text-gray-400">
                No orders match the current filters.
            </div>
        );
    }

    return (
        <>
            <ul class="order-list">
                {items.map((item) => (
                    <OrdersItem item={item} />
                ))}
            </ul>
        </>
    );
};
