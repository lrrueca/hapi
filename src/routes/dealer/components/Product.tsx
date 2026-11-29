import type { FC } from 'hono/jsx';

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
        <div class="card bg-base-100 mb-8 break-inside-avoid border border-zinc-200">
            {/* product image */}
            <div class="h-80 w-full px-4 pt-4">
                <figure class="h-full w-full rounded bg-zinc-100">
                    <img
                        src={product.imageUrl}
                        alt="Product"
                        class="h-75 w-full max-w-md object-contain"
                        onerror="this.onerror=null; this.src='/Selecta_2003.svg'; this.classList.add('p-24')"
                    />
                </figure>
            </div>
            <div class="card-body">
                {/* product name */}
                <h2 class="card-title">{title}</h2>
                <div>
                    {product.tags.map((tag: string, index: number) => (
                        <span
                            key={index}
                            class="badge mr-2 mb-2 bg-zinc-100 text-gray-500"
                        >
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
                        <button class="btn join-item bg-base-100 focus:border-base-300 hover:border-base-300 border-r-0 hover:shadow-none">
                            −
                        </button>
                        <input
                            type="number"
                            class="input join-item border-base-300 no-spinner w-12 border-x-0 text-center outline-0 focus:shadow-none"
                            value="1"
                            min="1"
                        />
                        <button class="btn join-item bg-base-100 focus:border-base-300 hover:border-base-300 border-l-0 hover:shadow-none">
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
