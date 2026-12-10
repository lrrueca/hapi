import type { FC } from 'hono/jsx';
import _ from 'lodash';
import Layout from '../components/Layout';
import Product from '../components/Home/Product';
import Search from '../components/Home/Search';
import Categories from '../components/Home/Categories';
import mockProducts from '@lib/seed/products.json';

const Home: FC = () => {
    const products = _.take(mockProducts, 10);

    return (
        <Layout>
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
                {products.map((product: Json) => (
                    <Product product={product} />
                ))}
            </div>
            <div class="flex justify-center">
                <button
                    type="button"
                    class="btn btn-ghost rounded font-normal"
                    hx-post="/dealer/api/search-products"
                    hx-trigger="click"
                    hx-swap="innerHTML"
                    hx-target="#product-catalog"
                >
                    Load More
                </button>
            </div>
        </Layout>
    );
};

export default Home;
