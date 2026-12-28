import Layout from '../components/Layout';
import Status from '../components/Status';
import Record from '../components/Orders/Record';
import StatusOptions from '../components/Orders/StatusOptions';
import { Icon } from '@components/Icon';

const Search = () => {
  return (
    <div class="flex w-full items-center gap-2 rounded border border-gray-300 bg-white pr-0 pl-4 sm:max-w-80">
      <input
        type="text"
        placeholder="Search order..."
        class="w-full border-none bg-transparent focus:ring-0 focus:outline-none"
        x-model="$store.orders.query"
        {...{ 'x-on:keydown.enter': '$store.orders.searchOrders()' }}
      />
      <button
        type="button"
        class="btn btn-link font-normal text-gray-500 no-underline"
        x-on:click="$store.orders.searchOrders()"
      >
        <Icon
          icon="lucide:search"
          width={18}
          height={18}
          color="currentColor"
        />
      </button>
    </div>
  );
};

const LoadMoreButton = () => {
  return (
    <template x-if="!$store.status.isLoading() && !$store.status.isError() && $store.orders.hasMore">
      <div class="flex justify-center">
        <button
          type="button"
          class="btn btn-ghost rounded font-normal"
          x-on:click="$store.orders.searchOrders(true)"
        >
          Load More
        </button>
      </div>
    </template>
  );
};

const Orders = () => {
  return (
    <Layout>
      <div x-init="$store.orders.searchOrders()">
        <div class="mb-4 flex flex-col gap-4 lg:mb-6">
          <div class="mb-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mb-4">
            <div class="text-2xl font-medium">Order History</div>
            <div class="flex w-full items-center justify-end gap-3" x-data>
              <Search />
            </div>
          </div>
          <StatusOptions />
        </div>
        <template x-if="$store.status.isIdle()">
          <div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <template x-for="record in $store.orders.records" key="record.id">
              <Record />
            </template>
          </div>
        </template>
        <LoadMoreButton />
        <Status />
      </div>
      <script src="/orders.js" type="module" defer></script>
    </Layout>
  );
};

export default Orders;
