import { DashboardHeader } from "@components/DashboardHeader";
import { Hono } from "hono";
import {
    FreezerAddForm,
    FreezerList,
    FreezerToolbar,
    Pagination,
} from "./_components/index";
import { getAllAsync } from "./freezers.handler";

const freezerRouter = new Hono();

freezerRouter.get("/", async (c) => {
    const data = await getAllAsync();
    return c.render(
        <>
            <DashboardHeader header="Freezer Management" icon="ph:browser" />
            <FreezerToolbar />
            <FreezerList items={data} />
            <Pagination />

            {/* drawer components */}
            <FreezerAddForm />
        </>,
        { title: "Freezers" },
    );
});

export default freezerRouter;
