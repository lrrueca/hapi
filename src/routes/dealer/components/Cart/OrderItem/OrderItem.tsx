import type { FC } from 'hono/jsx';
import { cx } from 'hono/css';
import { Icon } from '@components/Icon';

const formatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

const Image: FC<{ src: string }> = ({ src }) => {
    return (
        <figure class="h-full shrink-0">
            <img
                src={src}
                alt="Product"
                class="w-16 object-contain"
                onerror="this.onerror=null; this.src='/Selecta_2003.svg'; this.classList.add('p-24')"
            />
        </figure>
    );
};

const Quantity: FC = () => {
    const quantityButton =
        'btn join-item bg-base-100 focus:border-base-300 hover:border-base-300 hover:shadow-none btn-sm';

    const quantityInput =
        'input join-item border-base-300 no-spinner w-12 border-x-0 text-center outline-0 focus:shadow-none input-sm';

    return (
        <div class="join">
            <button class={cx(quantityButton, 'border-r-0')}>−</button>
            <input type="number" class={quantityInput} value="1" min="1" />
            <button class={cx(quantityButton, 'border-l-0')}>+</button>
        </div>
    );
};

const Product: FC<{ name: string; price: string }> = ({ name, price }) => {
    return (
        <div class="grow">
            <div class="mb-1 font-medium">{name}</div>
            <div class="mb-4 text-sm text-gray-500">{price}</div>
            <div class="mb-2 flex items-center">
                <Quantity />
                <div class="divider divider-horizontal"></div>
                <ItemTotalPrice qty={1} price={495} />
            </div>
            <RemoveButton />
        </div>
    );
};

const ItemTotalPrice: FC<{ qty: number; price: number }> = ({ qty, price }) => {
    const total = formatter.format(qty * price);

    return <div class="text-sm">{total}</div>;
};

const RemoveButton: FC = () => {
    return (
        <button type="button" class="btn btn-link px-0 no-underline">
            {/* ✕ */}
            <Icon icon="ph:trash" width="18" />
            <span class="">Remove</span>
        </button>
    );
};

const OrderItem: FC = () => {
    return (
        <div class="flex items-start gap-4 rounded-md border border-zinc-200 p-4">
            <Image src="https://assets.unileversolutions.com/v1/124823333.png" />
            <Product name="Selecta Supreme Cookies 1.4L" price="₱495.00" />
        </div>
    );
};

export default OrderItem;
