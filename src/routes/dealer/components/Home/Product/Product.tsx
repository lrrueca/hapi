import { cx } from 'hono/css';
import styles from './Product.styles';

const Image = () => {
    return (
        <figure class="h-full w-full rounded bg-zinc-100">
            <img
                x-bind:src="product.imageUrl"
                alt="Product"
                class={styles.productImage}
                // onerror="this.onerror=null; this.src='/Selecta_2003.svg'; this.classList.add('p-16')"
                x-on:error="
                    $el.onerror = null;
                    $el.src = '/Selecta_2003.svg';
                    $el.classList.add('p-16');
                "
            />
        </figure>
    );
};

const Tags = () => {
    return (
        <div class="mb-4 grow">
            <template x-for="tag in product.tags">
                <span class={styles.productTag} x-text="tag"></span>
            </template>
        </div>
    );
};

const Quantity = () => {
    /**
     * Note: `qty` comes from `x-data` in Product component.
     * This is a workaround to pass the quantity to the addToCart function.
     * The `qty` value is then passed to the `addToCart` function when the button is clicked.
     */

    return (
        <div class="join">
            <button
                class={cx(styles.quantityButton, 'border-r-0')}
                x-on:click="if (qty > 1) qty--"
            >
                −
            </button>
            <input
                id="`qty-${product.id}`"
                type="number"
                name="quantity"
                class={styles.quantityInput}
                x-model="qty"
                min="1"
            />
            <button
                class={cx(styles.quantityButton, 'border-l-0')}
                x-on:click="qty++"
            >
                +
            </button>
        </div>
    );
};

const AddToCart = () => {
    return (
        <button
            class="btn mt-4 w-full"
            type="button"
            x-on:click="$store.cart.addItem(product.id, qty)"
        >
            Add To Cart
        </button>
    );
};

const Product = () => {
    return (
        <div class={styles.productCard} x-data="{ qty: 1 }">
            <div class="h-50 w-full px-4 pt-4">
                {/* product image */}
                <Image />
            </div>
            <div class="card-body">
                {/* product details */}
                <h2
                    class="card-title mb-1 text-base"
                    x-text="`${product.name} ${product.weight}${product.weightUnit}`"
                ></h2>
                <Tags />

                <div class="card-actions items-center justify-between">
                    {/* price, quantity and add button */}
                    <div
                        class="text-base font-semibold"
                        x-text="new Intl.NumberFormat('en-PH', {
                            style: 'currency',
                            currency: 'PHP'
                        }).format(product.price)"
                    ></div>
                    <Quantity />
                    <AddToCart />
                </div>
            </div>
        </div>
    );
};

export default Product;
