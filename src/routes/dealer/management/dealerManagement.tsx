import { Hono } from 'hono';
import { jsxRenderer } from 'hono/jsx-renderer';

import Main from './_components/DashboardLayout.js';
import accountsRouter from './accounts/accounts.js';
import cabconRouter from './cabcon/cabconCode.js';
import dashboardRouter from './dashboard/dashboard.js';
import deploymentRouter from './deployments/deployments.js';
import freezerRouter from './freezers/freezers.js';
import ordersRouter from './orders/orders.js';
import badOrdersRouter from './bad-orders/badOrders.js';
import productsRouter from './products/products.js';
import pulloutRouter from './pullout/pullout.js';
import userRouter from './users/users.js';
import subjectForPulloutRouter from './subject-for-pullout/subjectForPullout.js';

export const dealerManagementRouter = new Hono();
dealerManagementRouter.use(
    '*',
    jsxRenderer(({ children, Layout }) => (
        <Layout>
            <Main>{children}</Main>
        </Layout>
    )),
);

dealerManagementRouter.route('/dashboard', dashboardRouter);
dealerManagementRouter.route('/accounts', accountsRouter);
dealerManagementRouter.route('/users', userRouter);
dealerManagementRouter.route('/freezers', freezerRouter);
dealerManagementRouter.route('/products', productsRouter);
dealerManagementRouter.route('/orders', ordersRouter);
dealerManagementRouter.route('/bad-orders', badOrdersRouter);
dealerManagementRouter.route('/deployments', deploymentRouter);
dealerManagementRouter.route('/pullout', pulloutRouter);
dealerManagementRouter.route('/subject-for-pullout', subjectForPulloutRouter);
dealerManagementRouter.route('/cabcon/code', cabconRouter);

export default dealerManagementRouter;
