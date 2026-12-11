import { Hono } from "hono";
import { jsxRenderer } from "hono/jsx-renderer";

import Main from "./_components/DashboardLayout.js";
import accountsRouter from "./accounts/accounts.js";
import cabconRouter from "./cabcon/cabconCode.js";
import dashboardRouter from "./dashboard/dashboard.js";
import deploymentRouter from "./deployments/deployments.js";
import freezerRouter from "./freezers/freezers.js";
import ordersRouter from "./orders/orders.js";
import badOrdersRouter from "./bad-orders/badOrders.js";
import productsRouter from "./products/products.js";
import pulloutRouter from "./pullout/pullout.js";
import userRouter from "./users/users.js";
import subjectForPulloutRouter from "./subject-for-pullout/subjectForPullout.js";

export const distributorRouter = new Hono();
distributorRouter.use(
  "*",
  jsxRenderer(({ children, Layout }) => (
    <Layout>
      <Main>{children}</Main>
    </Layout>
  )),
);

distributorRouter.route("/dashboard", dashboardRouter);
distributorRouter.route("/accounts", accountsRouter);
distributorRouter.route("/users", userRouter);
distributorRouter.route("/freezers", freezerRouter);
distributorRouter.route("/products", productsRouter);
distributorRouter.route("/orders", ordersRouter);
distributorRouter.route("/bad-orders", badOrdersRouter);
distributorRouter.route("/deployments", deploymentRouter);
distributorRouter.route("/pullout", pulloutRouter);
distributorRouter.route("/subject-for-pullout", subjectForPulloutRouter);
distributorRouter.route("/cabcon/code", cabconRouter);

export default distributorRouter;
