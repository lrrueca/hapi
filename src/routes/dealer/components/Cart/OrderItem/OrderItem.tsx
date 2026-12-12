import type { FC } from 'hono/jsx';
import { cx } from 'hono/css';
import { Icon } from '@components/Icon';

const formatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

const Image = () => {
    return (
        <figure class="h-full shrink-0">
            <img
                class="w-16 object-contain"
                x-bind:src="item.imageUrl"
                alt="Product"
                // onerror="this.onerror=null; this.src='/Selecta_2003.svg'; this.classList.add('p-16')"
                x-on:error="
                    $el.onerror = null;
                    $el.src = '/Selecta_2003.svg';
                    $el.classList.add('p-2');
                "
            />
        </figure>
    );
};

const Quantity = () => {
    const quantityButton =
        'btn join-item bg-base-100 focus:border-base-300 hover:border-base-300 hover:shadow-none btn-sm';

    const quantityInput =
        'input join-item border-base-300 no-spinner w-12 border-x-0 text-center outline-0 focus:shadow-none input-sm';

    return (
        <div class="join">
            <button
                class={cx(quantityButton, 'border-r-0')}
                x-on:click="if (item.quantity > 1) item.quantity--"
            >
                −
            </button>
            <input
                type="number"
                class={quantityInput}
                x-bind:value="item.quantity"
                min="1"
            />
            <button
                class={cx(quantityButton, 'border-l-0')}
                x-on:click="item.quantity++"
            >
                +
            </button>
        </div>
    );
};

const Product = () => {
    return (
        <div class="grow">
            <div class="mb-1 font-medium" x-text="item.name"></div>
            <div
                class="mb-4 text-sm text-gray-500"
                x-text="new Intl.NumberFormat('en-PH', {
                            style: 'currency',
                            currency: 'PHP'
                        }).format(item.price)"
            ></div>
            <div class="mb-2 flex items-center">
                <Quantity />
                <div class="divider divider-horizontal"></div>
                <ItemTotalPrice />
            </div>
            <RemoveButton />
        </div>
    );
};

const ItemTotalPrice = () => {
    return (
        <div class="text-sm" x-text="$store.cart.getItemTotal(item.id)"></div>
    );
};

const RemoveButton: FC = () => {
    return (
        <button
            type="button"
            class="btn btn-link px-0 no-underline"
            x-on:click="$store.cart.removeItem(item.id)"
        >
            <Icon icon="ph:trash" width="18" />
            <span class="">Remove</span>
        </button>
    );
};

const OrderItem: FC = () => {
    return (
        <div class="flex items-start gap-4 rounded-md border border-zinc-200 p-4">
            <Image />
            <Product />
        </div>
    );
};

export default OrderItem;
