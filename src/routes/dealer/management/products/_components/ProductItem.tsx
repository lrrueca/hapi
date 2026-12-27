import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import { ProductEditItem } from './ProductEditItem';

export const ProductItem: FC<{ item: Product }> = ({ item }) => {
    const isAvailable = item.variations.some((v) => v.isAvailable);

    return (
        <>
            <li class="account-item">
                <div class="wrapper">
                    <div>
                        <div class="list-label list-label-id">
                            {`Id: ${item.id}`}
                            <span
                                class="tooltip tooltip-top tooltip-start ml-2"
                                data-tip="Copy"
                            >
                                <Icon icon="ph:copy-simple" width="16" />
                            </span>
                        </div>
                        <div class="value-highlight">{item.name}</div>
                        <div>{`${_.startCase(item.brand)} \u00b7 ${isAvailable === true ? 'Available' : 'Unavailable'}`}</div>
                        <div>{`${item.variations.length} variation${item.variations.length === 1 ? '' : 's'}`}</div>
                    </div>
                    <div>
                        <div class="list-label">Variations:</div>
                        {item.variations.map((variation) => (
                            <div>{`${variation.weight}${variation.weightUnit} \u00b7 ${variation.packaging} \u00b7 \u20b1${variation.price} ${item.currency}`}</div>
                        ))}
                    </div>
                </div>
                <div class="actions *:inline-10">
                    <a
                        href={`/dealer/management/products/${item.id}/manage`}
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
