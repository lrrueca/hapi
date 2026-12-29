const Record = () => {
  return (
    <div class="bg-base-100 rounded-md border border-gray-200 p-4">
      <div class="flex items-start justify-between">
        <div class="divide-base-300 w-full space-y-4 divide-y">
          <div class="flex flex-col space-y-2 pb-4">
            {/* Order ID */}
            <div>
              <a
                x-bind:href="`/dealer/orders/${record.id}`"
                class="font-semibold"
                x-text="record.id"
              ></a>
            </div>

            {/* Order status */}
            <div
              class="badge badge-sm rounded border bg-gray-200 text-gray-500"
              x-text="record.orderStatus"
            ></div>
          </div>

          <div class="flex items-start justify-between">
            {/* Order total */}
            <div class="flex flex-col space-y-1">
              <span class="text-xs text-gray-400">Order total</span>
              <span
                class="text-sm font-semibold"
                x-text="$store.orders.formatTotal(record.id)"
              ></span>
            </div>

            {/* Item count */}
            <div class="flex flex-col space-y-1">
              <span class="text-xs text-gray-400">Items</span>
              <span
                class="text-sm font-semibold"
                x-text="record.orderItems.length"
              ></span>
            </div>

            {/* Delivery date */}
            <div class="flex flex-col space-y-1">
              <span class="text-xs text-gray-400">Delivery date</span>
              <template x-if="record.deliveryDate">
                <span
                  class="text-sm font-semibold"
                  x-text="new Date(record.deliveryDate).toLocaleDateString('en-US')"
                ></span>
              </template>
              <template x-if="!record.deliveryDate">
                <span class="text-sm font-semibold">N/A</span>
              </template>
            </div>

            {/* Date created */}
            <div class="flex flex-col space-y-1">
              <span class="text-xs text-gray-400">Date created</span>
              <span
                class="text-sm font-semibold"
                x-text="new Date(record.createdAt).toLocaleDateString('en-US')"
              ></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Record;
