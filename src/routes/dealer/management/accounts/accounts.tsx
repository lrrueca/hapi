import { DashboardHeader } from '@components/DashboardHeader';
import { Hono } from 'hono';
import {
    AccountAddForm,
    AccountList,
    AccountPage,
    AccountPageToolbar,
    AccountToolbar,
    Pagination,
} from './_components/index';
import { getAccountData, getAllAsync } from './accounts.handler';

const accountsRouter = new Hono();

accountsRouter.get('/', async (c) => {
    const data = await getAllAsync();
    return c.render(
        <>
            <DashboardHeader
                header="Account Management"
                icon="ph:address-book"
            />
            <AccountToolbar />
            <AccountList items={data} />
            <Pagination />

            {/* drawer components */}
            <AccountAddForm />
        </>,
        { title: 'Accounts' },
    );
});

accountsRouter.get(':id/manage', async (c) => {
    const id = c.req.param('id');
    const data = await getAccountData(id);
    return c.render(
        <>
            <DashboardHeader
                header={data.account.name}
                icon="ph:address-book"
            />
            <AccountPageToolbar />
            <AccountPage item={data} />

            {/* drawer components */}
        </>,
        { title: 'Account Manage' },
    );
});

export default accountsRouter;
