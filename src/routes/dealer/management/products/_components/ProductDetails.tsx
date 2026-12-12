import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const ProductDetails: FC<{ item: Product }> = ({ item }) => {
    return (
        <>
            <div class="bg-base-100 rounded px-2">
                {/* product details */}
                <div class="*:text-balance* flex flex-col gap-4 *:leading-8 *:text-gray-400 md:flex-row [&_.label]:w-full [&_.label]:border-t [&_.label]:border-gray-200 [&_.label]:text-xs [&_.label]:text-gray-500 md:[&_.label]:text-sm [&_.value]:font-semibold">
                    <div class="basis-1/2">
                        <div class="label border-none">
                            <span>{`Id: ${item.id}`}</span>
                            <span
                                class="tooltip tooltip-top tooltip-start ml-2"
                                data-tip="Copy"
                            >
                                <Icon icon="ph:copy-simple" width="16" />
                            </span>
                        </div>
                        <div class="text-xl leading-8 font-semibold text-gray-500 lg:text-2xl">
                            {item.name}
                        </div>
                        <div class="value">{`Brand \u00b7 ${_.startCase(item.brand)}`}</div>
                        <div class="value">{item.description}</div>
                    </div>
                    <div class="basis-1/2 border-t border-gray-200 md:border-none">
                        <div class="label border-none">Packaging:</div>
                        <div class="value">{`${item.weight}${item.weightUnit} \u00b7 ${item.packaging}`}</div>
                        <div class="label">Price:</div>
                        <div class="value">{`₱${item.price} ${item.currency}`}</div>
                        <div class="label">Badge:</div>
                        <div class="value">{item.badge}</div>
                        <div class="label">Availability:</div>
                        <div class="value">
                            {item.isAvailable === true
                                ? 'Available'
                                : 'Unavailable'}
                        </div>
                        <div class="label">Date Start:</div>
                        <div class="value">{item.createdAt}</div>
                        <div class="label">Updated At:</div>
                        <div class="value">{item.updatedAt}</div>
                    </div>
                </div>
                {/* actions */}
                <div class="h-10 content-end border-t border-gray-200">
                    <label
                        for={`product-edit-form-${item.id}`}
                        class="tooltip"
                        data-tip="Edit"
                    >
                        <Icon icon="ph:note-pencil" />
                    </label>
                    <button class="tooltip" data-tip="Delete Product">
                        <Icon icon="ph:eraser" />
                    </button>
                </div>
            </div>
        </>
    );
};
