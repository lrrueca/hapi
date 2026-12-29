import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import { ProductEditItem } from './ProductEditItem';

export const ProductItem: FC<{ item: Product }> = ({ item }) => {
  const isAvailable = item.variations.some((v) => v.isAvailable);

  return (
    <>
      <li class="item-row">
        <div class="item-body">
          <div>
            <div class="item-label item-label-id">
              {`Id: ${item.id}`}
              <span
                class="tooltip tooltip-top tooltip-start ml-2"
                data-tip="Copy"
              >
                <Icon icon="ph:copy-simple" width="16" />
              </span>
            </div>
            <div class="item-value item-value-highlight">{item.name}</div>
            <div class="item-value">{`${_.startCase(item.brand)} \u00b7 ${isAvailable === true ? 'Available' : 'Unavailable'}`}</div>
          </div>
          <div>
            {item.variations.map((variation) => (
              <>
                <div class="item-label">Packaging</div>
                <div class="item-value">{_.startCase(variation.packaging)}</div>
                <div class="item-label">Weight</div>
                <div class="item-value">{`${variation.weight}${variation.weightUnit}`}</div>
                <div class="item-label">Price:</div>
                <div class="item-value">{`${variation.price} ${_.upperCase(item.currency)}`}</div>
              </>
            ))}
          </div>
        </div>
        <div class="item-actions">
          <a
            href={`/distributor/products/${item.id}/manage`}
            class="tooltip tooltip-top tooltip-start"
            data-tip="Manage"
          >
            <Icon icon="ph:stack" />
          </a>
        </div>
      </li>

      {/* product edit form drawer component */}
      <ProductEditItem item={item} />
    </>
  );
};
