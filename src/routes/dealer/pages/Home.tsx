import type { FC } from 'hono/jsx';
import Layout from '../components/Layout';
import Product from '../components/Home/Product';
import mockProducts from '@lib/seed/products.json';

const Home: FC = () => {
    return (
        <Layout>
            <div class="mb-4 font-medium">Product Catalog</div>
            <div class="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {mockProducts.map((product: Json) => (
                    <Product product={product} />
                ))}
            </div>
        </Layout>
    );
};

export default Home;
