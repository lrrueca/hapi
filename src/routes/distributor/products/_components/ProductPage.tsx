import type { FC } from 'hono/jsx';
import { ProductDetails } from './ProductDetails';
import { ProductEditItem } from './ProductEditItem';

export const ProductPage: FC<{ item: Product }> = ({ item }) => {
    return (
        <div class="flex flex-col gap-4">
            <div class="tabs tabs-box">
                {/* details-section */}
                <input
                    type="radio"
                    name="tab"
                    class="tab"
                    aria-label="Details"
                    checked
                />
                <div class="tab-content bg-base-100 border-base-300 p-4">
                    <ProductDetails item={item} />
                    <ProductEditItem item={item} />
                </div>
            </div>
        </div>
    );
};
