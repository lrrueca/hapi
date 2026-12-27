import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const AccountDetails: FC<{ item: Account }> = ({ item }) => {
    return (
        <>
            <div class="bg-base-100 rounded px-2">
                {/* account details */}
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
                        <div class="value">{`${_.startCase(item.type)} \u00b7 ${item.isActive === true ? 'Active' : 'Idle'}`}</div>
                        <div class="value">Lorem Owner Name</div>
                    </div>
                    <div class="basis-1/2 border-t border-gray-200 md:border-none">
                        <div class="list-label border-none">Address:</div>
                        <div class="value">{item.addressLine1}</div>
                        <div class="value">{item.addressLine2}</div>
                        <div class="list-label">Phone:</div>
                        <div class="value">{item.phone}</div>
                        <div class="list-label">ISR Code:</div>
                        <div class="value">{item.isrCode}</div>
                        <div class="list-label">SAP Code:</div>
                        <div class="value">{item.sapCode}</div>
                        <div class="list-label">Date Start:</div>
                        <div class="value">{item.createdAt}</div>
                        <div class="list-label">Updated At:</div>
                        <div class="value">{item.updatedAt}</div>
                    </div>
                </div>
                {/* actions */}
                <div class="h-10 content-end border-t border-gray-200">
                    <label
                        for={`account-edit-form-${item.id}`}
                        class="tooltip"
                        data-tip="Edit"
                    >
                        <Icon icon="ph:note-pencil" />
                    </label>
                    <button class="tooltip" data-tip="Delete Account">
                        <Icon icon="ph:eraser" />
                    </button>
                </div>
            </div>
        </>
    );
};
