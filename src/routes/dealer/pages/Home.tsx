import type { FC } from 'hono/jsx';
import Layout from '../components/Layout';
import Product from '../components/Product';

type Props = {
    data: Json;
};

const Home: FC<Props> = ({ data }) => {
    return (
        <Layout>
            <div class="text-2xl mb-4">Product Catalog</div>
            <div class="columns-1 lg:columns-2 gap-8">
                {data.map((product: Json) => (
                    <Product data={product} />
                ))}
            </div>
        </Layout>
    );
};

export default Home;
