import type { FC } from 'hono/jsx';
import { Icon } from '@components/Icon';
import _ from 'lodash';
import Options from './Options';

const Header = () => {
  return (
    <div class="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
      <div>
        <div class="font-semibold">Filters</div>
        <div class="text-base-content/50 mt-0.5 text-xs">
          Refine your search results
        </div>
      </div>

      <label
        class="btn btn-sm btn-ghost btn-square"
        aria-label="Close filters"
        for="search-filters"
      >
        ✕
      </label>
    </div>
  );
};

const Footer = () => {
  return (
    <div class="border-base-200 bg-base-100 border-t p-4">
      <div class="flex gap-3">
        <button
          type="reset"
          class="btn flex-1 rounded"
          x-on:click="$store.catalog.clearSelection()"
        >
          Clear All
        </button>

        <button
          type="button"
          class="btn flex-1 rounded"
          x-on:click="$store.catalog.searchProducts(); $store.catalog.activeBrand = null;"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
};

const Search = () => {
  return (
    <div class="form-control">
      <label class="label">
        <span class="label-text mb-2">Search</span>
      </label>

      <label class="input input-bordered flex items-center gap-2 rounded">
        <Icon
          icon="lucide:search"
          width={18}
          height={18}
          color="currentColor"
        />
        <input
          type="search"
          name="query"
          class="grow"
          placeholder="Search products..."
          x-model="$store.catalog.query"
          {...{ 'x-on:keydown.enter': '$store.catalog.searchProducts()' }}
        />
      </label>
    </div>
  );
};

const Drawer: FC = () => {
  return (
    <div class="drawer mr-2 w-auto md:mr-0" x-data>
      <input id="search-filters" type="checkbox" class="drawer-toggle" />
      <div class="drawer-content">
        <label for="search-filters" class="btn drawer-button">
          <Icon
            icon="lucide:filter"
            width={18}
            height={18}
            color="currentColor"
          />
        </label>
      </div>
      <div class="drawer-side">
        <label
          for="search-filters"
          aria-label="close sidebar"
          class="drawer-overlay"
        ></label>

        <div class="bg-base-100 flex h-full w-80 flex-col" x-data>
          <Header />

          <div class="flex-1 space-y-6 overflow-y-auto p-5">
            <Search />
            <div class="divider my-0 border-t-0" />
            <Options label="Brand" param="brands" />
            <div class="divider my-0 border-t-0" />
            <Options label="Badge" param="badges" />
            <div class="divider my-0 border-t-0" />
            <Options label="Tag" param="tags" />
          </div>

          <Footer />
        </div>
      </div>
    </div>
  );
};

export default Drawer;
