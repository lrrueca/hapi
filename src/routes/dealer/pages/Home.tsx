import type { FC } from 'hono/jsx';
import Layout from '../components/Layout';

const Home: FC = () => {
    return (
        <Layout>
            <div class="text-2xl">Product Catalog</div>
        </Layout>
    );
};

export default Home;
