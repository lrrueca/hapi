import {
    orderStatusBadgeClasses,
    orderStatusOptions,
} from '@lib/config/orders.config';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

/**
 * Renders an order status as a daisyUI badge.
 */
export const OrderStatusBadge: FC<{ status: Order['orderStatus'] }> = ({
    status,
}) => {
    const labels = orderStatusOptions[0] as Record<string, string>;
    const badgeClass = orderStatusBadgeClasses[status] ?? 'badge-ghost';

    return (
        <span class={`badge badge-sm ${badgeClass}`}>
            {labels[status] ?? _.startCase(status)}
        </span>
    );
};
