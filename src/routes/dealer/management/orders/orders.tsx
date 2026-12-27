import { DashboardHeader } from '@components/DashboardHeader';
import { Icon } from '@components/Icon';
import { Hono } from 'hono';
import _ from 'lodash';
import {
    getOrderSubtotal,
    getAllAsync,
    getOrderById,
    type OrderFilters,
} from './orders.handler';
import {
    OrdersList,
    OrdersToolbar,
    OrderStatusBadge,
    Pagination,
} from './_components/index';

const ordersRouter = new Hono();

/**
 * Parse the `?q=` / `?status=` query params into handler filters.
 */
const parseFilters = (query: { q?: string; status?: string }): OrderFilters => {
    const filters: OrderFilters = {};
    if (query.q) {
        filters.q = query.q;
    }
    if (query.status) {
        filters.status = query.status as Order['orderStatus'];
    }
    return filters;
};

/**
 * Order management list — orders received from dealers and direct stores.
 *
 * Filtering (search + status) is applied server-side so the page works
 * with a plain GET form (no client-side state needed).
 */
ordersRouter.get('/', async (c) => {
    const filters = parseFilters(c.req.query());
    const data = await getAllAsync(filters);

    return c.render(
        <>
            <DashboardHeader header="Order Management" icon="ph:receipt" />
            <OrdersToolbar q={filters.q} status={filters.status} />
            <OrdersList items={data} />
            <Pagination />
        </>,
        { title: 'Orders' },
    );
});

/**
 * Order details — read-only view of a single received order.
 */
ordersRouter.get('/:id', async (c) => {
    const id = c.req.param('id');
    const data = await getOrderById(id);

    if (!data) {
        return c.html(<div class="px-4 leading-10">Order not found: {id}</div>);
    }

    const { order, account } = data;
    const subtotal = getOrderSubtotal(order);

    return c.render(
        <div class="row-span-full flex flex-col gap-4">
            <div class="flex flex-row items-center justify-between">
                <DashboardHeader
                    header={`Order ${order.id}`}
                    icon="ph:receipt"
                />
                <a
                    href="/dealer/management/orders"
                    class="btn btn-sm btn-ghost"
                >
                    <Icon icon="ph:arrow-left" />
                    Back to Orders
                </a>
            </div>

            {/* account-section */}
            <div class="bg-base-100 flex flex-col rounded p-4 md:flex-row md:gap-4">
                <div class="md:basis-1/2">
                    <div class="text-xs">Ordering Account:</div>
                    <div class="text-lg font-semibold text-gray-500">
                        {order.orderBy.name}
                    </div>
                    <div class="text-sm text-gray-400">
                        {_.startCase(account?.type ?? '')}
                    </div>
                </div>
                <div class="*:text-sm *:leading-8 *:font-semibold *:text-gray-400 md:basis-1/2">
                    <div>Order Date: {String(order.orderDate)}</div>
                    <div>
                        Delivery Date:{' '}
                        {order.deliveryDate ? String(order.deliveryDate) : '—'}
                    </div>
                    <div>
                        Date Delivered:{' '}
                        {order.dateDelivered
                            ? String(order.dateDelivered)
                            : '—'}
                    </div>
                    <div class="flex flex-row items-center gap-2">
                        Status: <OrderStatusBadge status={order.orderStatus} />
                    </div>
                </div>
            </div>

            {/* items-section */}
            <div class="bg-base-100 overflow-x-auto rounded">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Price</th>
                            <th>Qty</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        {order.orderItems.map((lineItem) => (
                            <tr>
                                <td>
                                    <div class="flex flex-row items-center gap-3">
                                        <img
                                            src={lineItem.variation.imageUrl}
                                            alt={lineItem.product.name}
                                            class="h-10 w-10 rounded bg-gray-50 object-contain"
                                        />
                                        <div>
                                            <div class="font-semibold">
                                                {lineItem.product.name}
                                            </div>
                                            <div class="text-xs text-gray-400">
                                                {`${lineItem.variation.weight}${lineItem.variation.weightUnit} · ${_.startCase(lineItem.product.brand)}`}
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td>
                                    ₱{lineItem.variation.price.toLocaleString()}
                                </td>
                                <td>{lineItem.quantity}</td>
                                <td>
                                    ₱
                                    {(
                                        lineItem.variation.price *
                                        lineItem.quantity
                                    ).toLocaleString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* summary-section */}
            <div class="bg-base-100 flex flex-col rounded p-4 md:flex-row md:gap-4">
                <div class="md:basis-1/2">
                    <div class="list-label">Remarks:</div>
                    {order.remarks.length > 0 ? (
                        <ul class="list-inside list-disc text-sm text-gray-500">
                            {order.remarks.map((remark) => (
                                <li>{remark}</li>
                            ))}
                        </ul>
                    ) : (
                        <div class="text-sm text-gray-400">No remarks</div>
                    )}
                </div>
                <div class="*:flex *:flex-row *:justify-between *:leading-8 md:basis-1/2">
                    <div>
                        <span>Subtotal</span>
                        <span>₱{subtotal.toLocaleString()}</span>
                    </div>
                    <div>
                        <span>Deduction</span>
                        <span>-₱{order.deduction.toLocaleString()}</span>
                    </div>
                    <div>
                        <span>Discount</span>
                        <span>-₱{order.discount.toLocaleString()}</span>
                    </div>
                    <div>
                        <span>Charges</span>
                        <span>+₱{order.charges.toLocaleString()}</span>
                    </div>
                    <div class="border-t border-gray-200 font-semibold text-gray-500">
                        <span>Total</span>
                        <span>₱{order.total.toLocaleString()}</span>
                    </div>
                </div>
            </div>
        </div>,
        { title: `Order ${order.id}` },
    );
});

export default ordersRouter;
