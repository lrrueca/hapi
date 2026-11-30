import type { FC } from 'hono/jsx';
import Layout from '../components/Layout';
import Product from '../components/Home/Product';
import mockProducts from '@lib/seed/products.json';

const Home: FC = () => {
    return (
        <Layout>
            <div class="mb-4 font-medium">Product Catalog</div>
            <div class="mb-4 columns-1 gap-8 lg:columns-2">
                {mockProducts.map((product: Json) => (
                    <Product product={product} />
                ))}
            </div>
        </Layout>
    );
};

export default Home;
