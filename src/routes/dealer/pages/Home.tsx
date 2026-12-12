import _ from 'lodash';
import Layout from '../components/Layout';
import Product from '../components/Home/Product';
import Search from '../components/Home/Search';
import Categories from '../components/Home/Categories';
import Loading from '../components/Loading';

const LoadMoreButton = () => {
    return (
        <template x-if="!$store.catalog.loading">
            <div class="flex justify-center">
                <button
                    type="button"
                    class="btn btn-ghost rounded font-normal"
                    x-on:click="$store.catalog.searchProducts($store.catalog.products.length + 4)"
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
                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div class="font-medium">Product Catalog</div>
                        <Search />
                    </div>
                    <Categories />
                </div>
                <div
                    id="product-catalog"
                    class="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                >
                    <template
                        x-for="product in $store.catalog.products"
                        key="product.id"
                    >
                        <Product />
                    </template>
                </div>
                <LoadMoreButton />
                <Loading
                    show="$store.catalog.loading"
                    message="Loading products. Please wait..."
                />
            </div>
            <script src="/catalog.js" defer></script>
        </Layout>
    );
};

export default Home;
