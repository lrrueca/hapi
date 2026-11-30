import type { FC } from 'hono/jsx';
import { cx } from 'hono/css';
import styles from './Product.styles';

const formatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
});

const Image: FC<{ src: string }> = ({ src }) => {
    return (
        <figure class="h-full w-full rounded bg-zinc-100">
            <img
                src={src}
                alt="Product"
                class={styles.productImage}
                onerror="this.onerror=null; this.src='/Selecta_2003.svg'; this.classList.add('p-24')"
            />
        </figure>
    );
};

const Tags: FC<{ tags: string[] }> = ({ tags }) => {
    return tags.map((tag: string, index: number) => (
        <span key={index} class={styles.productTag}>
            {tag}
        </span>
    ));
};

const Quantity: FC = () => {
    return (
        <div class="join">
            <button class={cx(styles.quantityButton, 'border-r-0')}>−</button>
            <input
                type="number"
                class={styles.quantityInput}
                value="1"
                min="1"
            />
            <button class={cx(styles.quantityButton, 'border-l-0')}>+</button>
        </div>
    );
};

const AddToCart: FC = () => {
    return (
        <button class="btn mt-4 w-full" type="button">
            Add To Cart
        </button>
    );
};

const Product: FC<{ product: Json }> = ({ product }) => {
    const title = `${product.name} ${product.weight}${product.weightUnit}`;
    const price = formatter.format(product.price);

    return (
        <div class={styles.productCard}>
            <div class="h-80 w-full px-4 pt-4">
                {/* product image */}
                <Image src={product.imageUrl} />
            </div>
            <div class="card-body">
                {/* product details */}
                <h2 class="card-title">{title}</h2>
                <div>{<Tags tags={product.tags} />}</div>
                <p class="mb-4">{product.description}</p>

                <div class="card-actions items-center justify-between">
                    {/* price, quantity and add button */}
                    <div class="text-lg font-bold">{price}</div>
                    <Quantity />
                    <AddToCart />
                </div>
            </div>
        </div>
    );
};

export default Product;
