import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import { ProductEditItem } from './ProductEditItem';

export const ProductItem: FC<{ item: Product }> = ({ item }) => {
    return (
        <>
            <li class="account-item">
                <div class="wrapper">
                    <div>
                        <div class="label label-id">
                            {`Id: ${item.id}`}
                            <span
                                class="tooltip tooltip-top tooltip-start ml-2"
                                data-tip="Copy"
                            >
                                <Icon icon="ph:copy-simple" width="16" />
                            </span>
                        </div>
                        <div class="value-highlight">{item.name}</div>
                        <div>{`${_.startCase(item.brand)} \u00b7 ${item.isAvailable === true ? 'Available' : 'Unavailable'}`}</div>
                        <div>{`₱${item.price} ${item.currency}`}</div>
                    </div>
                    <div>
                        <div class="label">Packaging:</div>
                        <div>{`${item.weight}${item.weightUnit} \u00b7 ${item.packaging}`}</div>
                        <div class="label">Badge:</div>
                        <div>{item.badge}</div>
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
