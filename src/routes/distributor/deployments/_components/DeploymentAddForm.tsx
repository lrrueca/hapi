import { Icon } from "@components/Icon";
import type { FC } from "hono/jsx";
import { deploymentOriginStatusOptions, deploymentDestinationStatusOptions } from "@lib/config/deployment.config";


export const DeploymentAddForm: FC = () => {
  return (
    <div class="drawer drawer-end">
      <input id="drawer-add-deployment-form" type="checkbox" class="drawer-toggle" />
      <div class="drawer-side">
        <label
          for="drawer-add-deployment-form"
          aria-label="close sidebar"
          class="drawer-overlay"
        />
        <div class="menu bg-base-200 min-h-full w-80 p-4 relative">
          <div class="w-min absolute right-0">
            <label
              for="drawer-add-deployment-form"
              class="btn btn-ghost hover:[background:none] hover:[border:none] hover:[outline:none] hover:[box-shadow:none]"
            >
              <Icon icon="ph:x" />
            </label>
          </div>

          <div>
           <h1>New Deployment</h1>

           <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4 mt-10">
             <legend class="fieldset-legend">Origin</legend>

             <label for="deployment-date" class="label">
               Deployment Date
             </label>
             <input id="deployment-date" type="text" class="input" placeholder="Deployment Date" required />
              <label class="input validator">
                <input type="search" required placeholder="Search origin by account id"/>
              </label>
              <button class="btn btn-outline">Search</button>
           </fieldset>

           <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4 mt-10">
             <legend class="fieldset-legend">Destination</legend>

             <label for="deployment-origin" class="label">Destination</label>
             <input
               id="deployment-origin"
               type="text"
               class="input"
               placeholder="Enter Origin Account Id"
               required
             />

             <label for="deployment-origin-status" class="label">
               Origin Status
             </label>
             <select id="deployment-origin-status" class="select">
               <option selected disabled>
                 Select Origin Status
               </option>
               {Object.entries(deploymentOriginStatusOptions[0]).map(
                 ([value, label]) => (
                   <option key={value} value={value}>
                     {label}
                   </option>
                 ),
               )}
             </select>
             <input type="search" placeholder="Search Or" />
           </fieldset>

           <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4 mt-10">
             <legend class="fieldset-legend">Submit</legend>
             <button class="btn btn-neutral mt-4">Submit</button>
           </fieldset>
          </div>
        </div>
      </div>
    </div>
  );
};
