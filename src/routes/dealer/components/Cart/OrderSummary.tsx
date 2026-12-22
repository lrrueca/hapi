const OrderSummary = () => {
  return (
    <div class="card bg-base-100 border border-zinc-200">
      <div class="card-body p-5">
        <h2 class="mb-4 text-lg font-medium">Order Summary</h2>

        {/* Cart Items */}
        <div class="divide-base-300 flex flex-col divide-y">
          <template x-for="item in $store.cart.items">
            <div key="item.id" class="py-6 last:pb-6 first-of-type:pt-0">
              <p
                class="mb-3 text-sm leading-relaxed font-medium"
                x-text="item.name"
              ></p>

              <div class="mt-2 flex items-center justify-between text-sm">
                <span
                  class="text-base-content/60"
                  x-text="item.quantity + ' × ' + $store.cart.formatPrice(item.id)"
                ></span>

                <span
                  class="font-medium"
                  x-text="$store.cart.getItemTotal(item.id)"
                ></span>
              </div>
            </div>
          </template>
        </div>

        {/* Price Breakdown */}
        <div class="border-base-300 space-y-3 border-t pt-4">
          <div class="flex justify-between text-sm">
            <span class="text-base-content/70">Subtotal</span>
            <span x-text="$store.cart.getCartTotal()"></span>
          </div>

          <div class="flex justify-between text-sm">
            <span class="text-base-content/70">Delivery Fee</span>
            <span class="text-base-content/50">Not applicable</span>
          </div>
        </div>

        {/* Total */}
        <div class="border-base-300 mt-1 border-t pt-4">
          <div class="flex items-center justify-between">
            <span class="text-base font-semibold">Total</span>
            <span
              class="text-xl font-bold"
              x-text="$store.cart.getCartTotal()"
            ></span>
          </div>
        </div>

        {/* Submit Order Button */}
        <button class="btn mt-4 w-full" x-on:click="$store.cart.submit()">
          Submit Order
        </button>
      </div>
    </div>
  );
};

export default OrderSummary;
