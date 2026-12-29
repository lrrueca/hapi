import _ from 'lodash';
import Layout from '../components/Layout';
import Product from '../components/Home/Product';
import Search from '../components/Home/Search';
import Categories from '../components/Home/Categories';
import Status from '../components/Status';

const LoadMoreButton = () => {
  return (
    <template x-if="!$store.status.isLoading() && !$store.status.isError() && $store.catalog.hasMore">
      <div class="flex justify-center">
        <button
          type="button"
          class="btn btn-ghost rounded font-normal"
          x-on:click="$store.catalog.searchProducts(true)"
        >
          Load More
        </button>
      </div>
    </template>
  );
};

const Home = () => {
  return (
    <Layout>
      <div x-init="$store.catalog.searchProducts()">
        <div class="mb-4 flex flex-col gap-4">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mb-4">
            <div class="text-2xl font-medium">Product Catalog</div>
            <Search />
          </div>
          <Categories />
        </div>
        <template x-if="$store.status.isIdle()">
          <div class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <template
              x-for="product in $store.catalog.products"
              key="product.id"
            >
              <Product />
            </template>
          </div>
        </template>
        <LoadMoreButton />
        <Status />
      </div>
      <script src="/catalog.js" type="module" defer></script>
    </Layout>
  );
};

export default Home;
