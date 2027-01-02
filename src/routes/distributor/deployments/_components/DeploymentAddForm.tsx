import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

import { Field } from './Field';

/**
 * Add-deployment drawer. Mirrors the `CabconAddForm` drawer shell,
 * fieldset, and Reset/Search footer; the fields are the deployment's
 * own: deployment date and destination account id.
 *
 * Wired to `GET /distributor/deployments/account/search` via HTMX: the
 * response is the refreshed `#destination-account` fragment swapped in
 * place. The drawer stays open so the found account can be reviewed
 * and the search refined.
 */
export const DeploymentAddForm: FC = () => {
  const drawerId = 'drawer-add-deployment-form';

  return (
    <div class="drawer drawer-end">
      <input id={drawerId} type="checkbox" class="drawer-toggle" />
      <div class="drawer-side">
        <label
          for={drawerId}
          aria-label="close sidebar"
          class="drawer-overlay"
        />
        <div class="menu bg-base-200 relative min-h-full w-full p-4 sm:w-80">
          <div class="absolute right-0 w-min">
            <label
              for={drawerId}
              class="btn btn-ghost hover:[box-shadow:none] hover:[outline:none] hover:[background:none] hover:[border:none]"
            >
              <Icon icon="ph:x" />
            </label>
          </div>

          <form
            action="/distributor/deployments/account/search"
            method="get"
            hx-get="/distributor/deployments/account/search"
            hx-target="#destination-account"
            hx-swap="outerHTML"
          >
            <fieldset class="fieldset bg-base-200 border-base-300 rounded-box mt-10 w-full border p-4">
              <legend class="fieldset-legend">Destination</legend>

              <Field
                id="deployment-date"
                name="deploymentDate"
                label="Deployment Date"
                type="date"
                placeholder=""
                autocomplete="off"
                required
              />

              <Field
                id="destination-account-id"
                name="id"
                label="Search"
                placeholder="Search Destination Account Id"
                maxlength={26}
                autocomplete="off"
                required
              />

              <div class="mt-2 flex flex-row items-center gap-4">
                <button type="reset" class="btn btn-outline min-w-0 flex-1">
                  Reset
                </button>
                <button type="submit" class="btn btn-neutral min-w-0 flex-1">
                  Search
                </button>
              </div>
            </fieldset>
          </form>

          {/* account found section */}
          <div id="destination-account" class="px-4 leading-10">
            No account has been searched...
          </div>
        </div>
      </div>
    </div>
  );
};
