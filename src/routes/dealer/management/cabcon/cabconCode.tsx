import { Hono } from 'hono';
import { getAllAsync } from './cabconCode.handlers.js';
import {
    CabconToolbar,
    CabconList,
    Pagination,
    CabconAddForm,
} from './_components';
import { DashboardHeader } from '@components/DashboardHeader.js';

const cabconRouter = new Hono();

cabconRouter.get('/', async (c) => {
    const items = await getAllAsync();
    return c.render(
        <>
            <DashboardHeader header="User Management" icon="ph:users" />
            <CabconToolbar />
            <CabconList items={items} />
            <Pagination />

            {/* drawers */}
            <CabconAddForm />
        </>,
        { title: 'Cabcon Code' },
    );
});

export default cabconRouter;
