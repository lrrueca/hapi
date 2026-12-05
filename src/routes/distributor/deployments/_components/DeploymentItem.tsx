import { Icon } from "@components/Icon";
import type { FC } from "hono/jsx";
import _ from "lodash";
import type { DeploymentWithAccounts } from "../deployments.handler";
import { DeploymentEditItem } from "./DeploymentEditItem";

export const DeploymentItem: FC<{ item: DeploymentWithAccounts }> = ({
  item,
}) => {
  const { deployment, origin, destination, freezers } = item;

  return (
    <>
      <li class="deployment-item">
        <div class="wrapper">
          <div>
            <div class="label label-id">Id: {deployment.id}</div>
            <div class="value-highlight">{destination?.name}</div>
            <div class="label">Origin:</div>
            <div>{origin?.name}</div>
            <div class="label">Origin Status:</div>
            <div>{_.startCase(deployment.originStatus)}</div>
            <div class="label">Destination Status:</div>
            <div>{_.startCase(deployment.destinationStatus)}</div>
            <div class="label">Deployment Date:</div>
            <div>{String(deployment.deploymentDate)}</div>
          </div>
          <div>
            <div class="label">Freezers:</div>
            <div>{`${freezers.length} Total`}</div>
            <div class="label">Address:</div>
            <div>{deployment.destinationAddressLine1}</div>
            <div>{deployment.destinationAddressLine2}</div>
          </div>
        </div>
        <div class="actions">
          <span class="tooltip" data-tip="Edit">
            <label for={`deployment-edit-form-${deployment.id}`}>
              <Icon icon="ph:note-pencil" />
            </label>
          </span>
          <span>
            <button class="tooltip" data-tip="Delete">
              <Icon icon="ph:eraser" />
            </button>
          </span>
        </div>
      </li>

      {/* deployment edit form drawer component */}
      <DeploymentEditItem item={item} />
    </>
  );
};
