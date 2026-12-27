import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import { orderStatusOptions } from '@lib/config/orders.config';

export const BadOrdersToolbar: FC<{ q?: string; status?: string }> = ({
    q,
    status,
}) => {
    return (
        <div class="flex flex-row gap-2 place-self-center justify-self-end px-4">
            {/* filter */}
            <label class="btn btn-sm btn-outline rounded-full">
                <button onclick="bad_orders_filter.showModal()">
                    <Icon icon="ph:sliders-horizontal" />
                </button>
            </label>

            {/* filter modal */}
            <dialog id="bad_orders_filter" class="modal modal-top">
                <div class="modal-box rounded-b-box mx-auto flex w-[clamp(320px,100%,600px)] max-w-none flex-col gap-4">
                    <div class="modal-action mt-0">
                        <form method="dialog">
                            <button class="btn btn-sm btn-ghost">
                                <Icon icon="ph:x" />
                            </button>
                        </form>
                    </div>

                    {/* The form GETs the bad orders list page so filtering is
                        handled server-side and the list re-renders. */}
                    <form
                        action="/dealer/management/bad-orders"
                        method="get"
                        class="flex flex-col gap-4"
                    >
                        {/* search */}
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                            <legend class="fieldset-legend">Search</legend>
                            <label class="input mx-auto w-full">
                                <Icon icon="ph:magnifying-glass" />
                                <input
                                    id="search-bad-orders"
                                    type="search"
                                    name="q"
                                    placeholder="Search"
                                    value={q}
                                    autofocus
                                />
                            </label>
                            <span class="text-xs">
                                Search by Bad Order ID or Reporting Account
                            </span>
                        </fieldset>

                        {/* status filter */}
                        <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                            <legend class="fieldset-legend">Filter</legend>

                            <label for="select-bad-order-status" class="label">
                                Order Status
                            </label>
                            <select
                                id="select-bad-order-status"
                                name="status"
                                class="select select-bordered w-full"
                            >
                                <option value="">All Statuses</option>
                                {Object.entries(orderStatusOptions[0]).map(
                                    ([value, label]) => (
                                        <option
                                            key={value}
                                            value={value}
                                            selected={status === value}
                                        >
                                            {label}
                                        </option>
                                    ),
                                )}
                            </select>
                        </fieldset>

                        <div class="mt-4 flex justify-end gap-2">
                            <a
                                href="/dealer/management/bad-orders"
                                class="btn btn-ghost btn-compact"
                                onclick="bad_orders_filter.close()"
                            >
                                Clear
                            </a>
                            <button type="submit" class="btn btn-neutral btn-compact">
                                Apply
                            </button>
                        </div>
                    </form>
                </div>
            </dialog>
        </div>
    );
};
