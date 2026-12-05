import { Icon } from "@components/Icon";
import type { FC } from "hono/jsx";
import _ from "lodash";
import type { DeploymentWithAccounts } from "../deployments.handler";
import {
    deploymentDestinationStatusOptions,
    deploymentOriginStatusOptions,
} from "@lib/config/deployment.config";

export const DeploymentEditItem: FC<{ item: DeploymentWithAccounts }> = ({
  item,
}) => {
  const { deployment, origin, destination, freezers } = item;

  return (
    <div class="drawer drawer-end">
      <input
        id={`deployment-edit-form-${deployment.id}`}
        type="checkbox"
        class="drawer-toggle"
      />
      <div class="drawer-side">
        <label
          for={`deployment-edit-form-${deployment.id}`}
          aria-label="close sidebar"
          class="drawer-overlay"
        />
        <div class="menu bg-base-200 min-h-full w-80 p-4 flex flex-col gap-2">
          <label for={`deployment-edit-form-${deployment.id}`} class="ml-auto">
            <Icon icon="ph:x" />
          </label>
          <form>
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
              <legend class="fieldset-legend text-gray-500">
                Edit Deployment Details
              </legend>

              <label for={`deployment-date-${deployment.id}`} class="label">
                Deployment Date
              </label>
              <input
                id={`deployment-date-${deployment.id}`}
                type="text"
                class="input"
                placeholder="Deployment Date"
                value={String(deployment.deploymentDate)}
              />

              <label for={`deployment-origin-${deployment.id}`} class="label">
                Origin
              </label>
              <input
                id={`deployment-origin-${deployment.id}`}
                type="text"
                class="input"
                placeholder="Origin"
                value={origin?.name}
              />

              <label
                for={`deployment-origin-status-${deployment.id}`}
                class="label"
              >
                Origin Status
              </label>
              <select
                id={`deployment-origin-status-${deployment.id}`}
                class="select"
              >
                <option disabled selected>
                  {_.startCase(deployment.originStatus)}
                </option>
                {Object.entries(deploymentOriginStatusOptions[0]).map(
                  ([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ),
                )}
              </select>

              <label
                for={`deployment-destination-${deployment.id}`}
                class="label"
              >
                Destination
              </label>
              <input
                id={`deployment-destination-${deployment.id}`}
                type="text"
                class="input"
                placeholder="Destination"
                value={destination?.name}
              />

              <label
                for={`deployment-destination-status-${deployment.id}`}
                class="label"
              >
                Destination Status
              </label>
              <select
                id={`deployment-destination-status-${deployment.id}`}
                class="select"
              >
                <option disabled selected>
                  {_.startCase(deployment.destinationStatus)}
                </option>
                {Object.entries(deploymentDestinationStatusOptions[0]).map(
                  ([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ),
                )}
              </select>


              {/* freezers to add or delete section */}
              <div class="flex flex-col gap-4 p-4 mt-4 bg-gray-100 rounded">
                <div class="flex flex-row items-center">
                  <span class="text-base">
                    Freezers: {`${freezers.length} Total`}
                  </span>
                  <span class="ml-auto">
                    <button class="btn btn-neutral text-xs">Add</button>
                  </span>
                </div>
                {freezers.map((freezer, idx) => (
                  <div
                    key={freezer.id}
                    class="flex flex-col gap-1 p-2 border border-gray-200 bg-base-100 rounded"
                  >
                    <span class="text-xs">{freezer.barcode}</span>
                    <span class="text-lg text-balance">
                      {`${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
                    </span>
                    <span class="text-xs">
                      {`${freezer.capacity}${freezer.unit}`} &middot;{" "}
                      {`${freezer.yearModel}`}
                    </span>
                    <span class="py-1 flex">
                      <button class="btn border-gray-200 text-xs p-1 px-2 ml-auto">
                        <Icon icon="ph:eraser" width="18" />
                      </button>
                    </span>
                  </div>
                ))}
              </div>

              <button class="btn btn-neutral mt-4">Submit</button>
            </fieldset>
          </form>
        </div>
      </div>
    </div>
  );
};
