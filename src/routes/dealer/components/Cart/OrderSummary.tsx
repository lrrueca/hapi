import type { FC } from 'hono/jsx';

const formatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

const OrderSummary: FC<{ total: number }> = ({ total }) => {
    const formatted = formatter.format(total);

    return (
        <div class="mt-4 flex items-center justify-between">
            <div class="font-medium">Total: {formatted}</div>
            <button class="btn">Place Order</button>
        </div>
    );
};

export default OrderSummary;
