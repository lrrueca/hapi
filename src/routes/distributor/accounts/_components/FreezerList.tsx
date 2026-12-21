import { Icon } from '@/components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

import type { ManageFreezer } from '../accounts.handler';

const FreezerItem: FC<{ item: ManageFreezer }> = ({ item }) => {
    const spec =
        item.brand && item.model
            ? `${_.startCase(item.brand)} - ${_.startCase(item.model)}`
            : '-';
    const capacity =
        item.capacity !== null && item.capacity !== undefined
            ? `${item.capacity} ${item.unit ?? ''}`.trim()
            : '-';

    return (
        <li class="rounded border border-gray-400 p-4">
            <div class="flex flex-col gap-4 *:leading-8 *:text-balance md:flex-row [&_.label]:w-full [&_.label]:border-t [&_.label]:border-gray-200 [&_.label]:text-xs [&_.label]:text-gray-500 md:[&_.label]:text-sm [&_.value]:font-semibold [&_.value]:break-all [&_.value]:text-gray-400">
                <div class="basis-1/2">
                    <div class="label border-none">Id:</div>
                    <div class="value">{item.id || '-'}</div>
                    <div class="label">Model:</div>
                    <div class="text-xl leading-8 font-semibold text-gray-500 lg:text-2xl">
                        {spec}
                    </div>
                </div>
                <div class="basis-1/2">
                    <div class="label md:border-none">Barcode:</div>
                    <div class="value">{item.barcode || '-'}</div>
                    <div class="label">Capacity:</div>
                    <div class="value">{capacity || '-'}</div>
                    <div class="label">Year Model:</div>
                    <div class="value">{item.yearModel || '-'}</div>
                </div>
            </div>
        </li>
    );
};

export const FreezerList: FC<{ accountId: string; items: ManageFreezer[] }> = ({
    accountId,
    items,
}) => {
    return (
        <ul class="grid grid-cols-1 gap-4">
            {/* top-row section */}
            <li class="flex flex-row items-center">
                <span>Freezers: {items.length}</span>
                <span
                    class="tooltip tooltip-top tooltip-end ml-auto"
                    data-tip="Deploy A Freezer"
                >
                    <a
                        href={`/distributor/deployments/destination-account/${accountId}`}
                        class="btn btn-neutral"
                    >
                        <Icon icon="ph:truck" />
                    </a>
                </span>
            </li>

            {/* freezer list — every freezer currently held by this account */}
            {items.length === 0 && (
                <li class="text-base-content/60 rounded border border-dashed border-gray-300 p-4 text-sm">
                    No freezers deployed to this account yet.
                </li>
            )}
            {items.map((item) => (
                <FreezerItem item={item} key={item.id} />
            ))}
        </ul>
    );
};
