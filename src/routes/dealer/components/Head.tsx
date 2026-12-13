import type { FC } from 'hono/jsx';

const Brand: FC = () => {
    return (
        <a href="/dealer" class="flex items-center gap-2">
            <span>
                <img src="/Selecta_2003.svg" alt="App Logo" width="24" />
            </span>
            <span>{import.meta.env.VITE_APP_NAME}</span>
        </a>
    );
};

const Cart: FC = () => {
    return (
        <a href="/dealer/cart" class="btn btn-link p-0 no-underline" x-data>
            Cart{' '}
            <span
                class="badge badge-sm border bg-zinc-200"
                x-text="$store.cart.countItems()"
            ></span>
        </a>
    );
};

const Logout: FC = () => {
    return (
        <a href="/logout" class="btn btn-link p-0 no-underline">
            Logout
        </a>
    );
};

const Head: FC = () => {
    return (
        <div class="mb-4 border-b border-b-zinc-200 py-4">
            <div class="wrap">
                <div class="flex items-center justify-between">
                    <Brand />
                    <div class="flex items-center justify-between gap-4 lg:gap-6">
                        <Cart />
                        <Logout />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Head;
