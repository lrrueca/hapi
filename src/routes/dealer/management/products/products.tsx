import { DashboardHeader } from '@components/DashboardHeader';
import { Hono } from 'hono';
import {
    ProductAddForm,
    ProductList,
    ProductPage,
    ProductPageToolbar,
    ProductToolBar,
    Pagination,
} from './_components/index';
import { getAllAsync, getProductData } from './products.handler';

const productsRouter = new Hono();

productsRouter.get('/', async (c) => {
    const data = await getAllAsync();
    return c.render(
        <>
            <DashboardHeader header="Product Management" icon="ph:ice-cream" />
            <ProductToolBar />
            <ProductList items={data} />
            <Pagination />

            {/* drawer components */}
            <ProductAddForm />
        </>,
        { title: 'Products' },
    );
});

productsRouter.get(':id/manage', async (c) => {
    const id = c.req.param('id');
    const data = await getProductData(id);
    return c.render(
        <>
            <DashboardHeader header={data.name} icon="ph:ice-cream" />
            <ProductPageToolbar />
            <ProductPage item={data} />

            {/* drawer components */}
        </>,
        { title: 'Product Manage' },
    );
});

export default productsRouter;
