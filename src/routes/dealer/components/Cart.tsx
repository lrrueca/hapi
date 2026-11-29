import type { FC } from 'hono/jsx';

const Cart: FC = () => {
    return (
        <a class="btn btn-link p-0 no-underline">
            Cart <div class="badge badge-sm border bg-zinc-200">+99</div>
        </a>
    );
};

export default Cart;
