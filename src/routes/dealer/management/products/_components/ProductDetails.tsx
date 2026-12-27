import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const ProductDetails: FC<{ item: Product }> = ({ item }) => {
    const isAvailable = item.variations.some((v) => v.isAvailable);

    return (
        <>
            <div class="bg-base-100 rounded px-2">
                {/* product details */}
                <div class="*:text-balance* flex flex-col gap-4 *:leading-8 *:text-gray-400 md:flex-row [&_.label]:w-full [&_.label]:border-t [&_.label]:border-gray-200 [&_.label]:text-xs [&_.label]:text-gray-500 md:[&_.label]:text-sm [&_.value]:font-semibold">
                    <div class="basis-1/2">
                        <div class="list-label border-none">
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
                        <div class="list-label">Tags:</div>
                        <div class="value">{item.tags.join(', ')}</div>
                    </div>
                    <div class="basis-1/2 border-t border-gray-200 md:border-none">
                        <div class="list-label">Availability:</div>
                        <div class="value">
                            {isAvailable === true ? 'Available' : 'Unavailable'}
                        </div>
                        <div class="list-label">Date Start:</div>
                        <div class="value">{item.createdAt}</div>
                        <div class="list-label">Updated At:</div>
                        <div class="value">{item.updatedAt}</div>
                    </div>
                </div>

                {/* variations-section */}
                <div class="mt-4">
                    <div class="list-label">
                        Variations ({item.variations.length})
                    </div>
                    <ul class="divide-y divide-gray-200">
                        {item.variations.map((variation) => (
                            <li class="flex flex-row items-center justify-between gap-4 py-2">
                                <div>
                                    <div class="font-semibold">
                                        {`${variation.weight}${variation.weightUnit} \u00b7 ${variation.packaging}`}
                                    </div>
                                    <div class="text-xs text-gray-400">
                                        {`${_.startCase(variation.badge)} \u00b7 ${variation.isAvailable === true ? 'Available' : 'Unavailable'}`}
                                    </div>
                                </div>
                                <div class="font-semibold">
                                    {`\u20b1${variation.price} ${item.currency}`}
                                </div>
                            </li>
                        ))}
                    </ul>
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
