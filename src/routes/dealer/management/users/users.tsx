import { DashboardHeader } from '@components/DashboardHeader';
import { Hono } from 'hono';
import {
    Pagination,
    UserAddForm,
    UserList,
    UserToolbar,
} from './_components/index';
import { getAllAsync } from './users.handler';

const userRouter = new Hono();

userRouter.get('/', async (c) => {
    const data = await getAllAsync();
    return c.render(
        <>
            <DashboardHeader header="User Management" icon="ph:users" />
            <UserToolbar />
            <UserList items={data} />
            <Pagination />

            {/* drawer components */}
            <UserAddForm />
        </>,
        { title: 'Users' },
    );
});

export default userRouter;
