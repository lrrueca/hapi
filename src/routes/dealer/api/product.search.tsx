import { Context } from 'hono';
import _ from 'lodash';
import mockProducts from '@lib/seed/products.json';
import Product from '../components/Home/Product';

export default async (c: Context) => {
    const items = _.take(mockProducts, 20);
    const elems = items.map((product: Json) => <Product product={product} />);

    return c.html(<>{elems}</>);
};
