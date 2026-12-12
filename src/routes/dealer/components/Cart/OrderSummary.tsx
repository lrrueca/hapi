import type { FC } from 'hono/jsx';

const formatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

const OrderSummary = () => {
    return (
        <div class="mt-4 flex items-center justify-between">
            <div class="font-medium">
                Total: <span x-text="$store.cart.getCartTotal()"></span>
            </div>
            <button class="btn">Place Order</button>
        </div>
    );
};

export default OrderSummary;
