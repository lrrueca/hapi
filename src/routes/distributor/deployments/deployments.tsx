import { DashboardHeader } from "@components/DashboardHeader";
import { Hono } from "hono";
import {
    DeploymentAddForm,
    DeploymentList,
    DeploymentToolbar,
    Pagination,
} from "./_components/index";
import { getAllAsync } from "./deployments.handler";

const deploymentRouter = new Hono();

deploymentRouter.get("/", async (c) => {
  const data = await getAllAsync();
  return c.render(
    <>
      <DashboardHeader header="Deployment Management" icon="ph:calendar-blank" />
      <DeploymentToolbar />
      <DeploymentList items={data} />
      <Pagination />

      {/* drawer component */}
      <DeploymentAddForm />
    </>,
    { title: "Deployments" },
  );
});

export default deploymentRouter;
