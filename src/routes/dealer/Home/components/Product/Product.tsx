import type { FC } from 'hono/jsx';
import { cx } from 'hono/css';
import styles from './Product.styles';

type Props = {
    product: Json;
};

const formatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

const Product: FC<Props> = ({ product }) => {
    const title = `${product.name} ${product.weight}${product.weightUnit}`;
    const price = formatter.format(product.price);

    return (
        <div class={styles.productCard}>
            {/* product image */}
            <div class="h-80 w-full px-4 pt-4">
                <figure class="h-full w-full rounded bg-zinc-100">
                    <img
                        src={product.imageUrl}
                        alt="Product"
                        class={styles.productImage}
                        onerror="this.onerror=null; this.src='/Selecta_2003.svg'; this.classList.add('p-24')"
                    />
                </figure>
            </div>
            <div class="card-body">
                {/* product name */}
                <h2 class="card-title">{title}</h2>
                <div>
                    {product.tags.map((tag: string, index: number) => (
                        <span key={index} class={styles.productTag}>
                            {tag}
                        </span>
                    ))}
                </div>

                {/* product description */}
                <p class="mb-4">{product.description}</p>

                <div class="card-actions items-center justify-between">
                    {/* price */}
                    <div class="text-lg font-bold">{price}</div>

                    {/* quantity */}
                    <div class="join">
                        <button class={cx(styles.quantityButton, 'border-r-0')}>
                            −
                        </button>
                        <input
                            type="number"
                            class={styles.quantityInput}
                            value="1"
                            min="1"
                        />
                        <button class={cx(styles.quantityButton, 'border-l-0')}>
                            +
                        </button>
                    </div>

                    {/* add-to-card button */}
                    <button class="btn mt-4 w-full" type="button">
                        Add To Cart
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Product;
