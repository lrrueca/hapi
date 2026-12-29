import type { FC } from "hono/jsx";
import type { DeploymentWithAccounts } from "../deployments.handler";
import { DeploymentItem } from "./DeploymentItem";

export const DeploymentList: FC<{ items: DeploymentWithAccounts[] }> = ({
  items,
}) => {
  return (
    <>
      <ul class="item-list">
        {items.map((item) => (
          <DeploymentItem item={item} />
        ))}
      </ul>
    </>
  );
};
