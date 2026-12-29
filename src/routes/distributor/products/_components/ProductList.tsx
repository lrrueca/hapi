import type { FC } from 'hono/jsx';
import { ProductItem } from './ProductItem';

export const ProductList: FC<{ items: Product[] }> = ({ items }) => {
  return (
    <ul class="item-list">
      {items.map((item) => (
        <ProductItem item={item} />
      ))}
    </ul>
  );
};
