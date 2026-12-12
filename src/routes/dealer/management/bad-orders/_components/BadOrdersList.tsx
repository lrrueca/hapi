import type { FC } from 'hono/jsx';
import type { BadOrderWithAccount } from '../badOrders.handler';
import { BadOrdersItem } from './BadOrdersItem';

export const BadOrdersList: FC<{ items: BadOrderWithAccount[] }> = ({
    items,
}) => {
    if (items.length === 0) {
        return (
            <div class="p-4 text-center text-sm text-gray-400">
                No bad orders match the current filters.
            </div>
        );
    }

    return (
        <>
            <ul class="order-list">
                {items.map((item) => (
                    <BadOrdersItem item={item} />
                ))}
            </ul>
        </>
    );
};
