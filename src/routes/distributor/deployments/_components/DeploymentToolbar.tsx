import { IconCalendarPlus } from '@/components/CalendarIcon';
import { Icon } from '@components/Icon';
import { deploymentStatus } from '@lib/config/deployment.config';
import type { FC } from 'hono/jsx';
import type { DeploymentListQuery } from '../deployments.handler';

// Destination type is the destination account's type. An empty value means
// no filter (all destination types).
const DESTINATION_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'dealer', label: 'Dealer' },
  { value: 'direct-store', label: 'Direct Store' },
  { value: 'hapistore', label: 'Hapistore' },
];

// One composite `key:dir` value per option; deployment date newest first
// is the default.
const SORT_OPTIONS = [
  { value: 'deployment_date:desc', label: 'Deployment date newest first' },
  { value: 'deployment_date:asc', label: 'Deployment date oldest first' },
  { value: 'created_at:desc', label: 'Created date newest first' },
  { value: 'created_at:asc', label: 'Created date oldest first' },
];

export const DeploymentToolbar: FC<{ query: DeploymentListQuery }> = ({
  query,
}) => {
  return (
    <>
      <div class="flex flex-row gap-2 place-self-center justify-self-end">
        {/* search and filter */}
        <button
          type="button"
          aria-label="Search and Filter"
          class="btn btn-outline btn-compact tooltip tooltip-top tooltip-end rounded-full"
          data-tip="Search and Filter"
          onclick="document.getElementById('deployment-search-dialog').showModal()"
        >
          <Icon icon="ph:sliders-horizontal" />
        </button>

        <dialog id="deployment-search-dialog" class="modal modal-top">
          <div class="modal-box rounded-b-box mx-auto flex w-[clamp(320px,100%,600px)] max-w-[calc(100vw-2rem)] flex-col gap-4">
            <div class="modal-action mt-0">
              <form method="dialog">
                <button
                  type="submit"
                  aria-label="Close"
                  class="btn btn-sm btn-ghost"
                >
                  <Icon icon="ph:x" />
                </button>
              </form>
            </div>

            <form action="" class="flex flex-col gap-4">
              {/* search */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
                <legend class="fieldset-legend">Search</legend>
                <label class="input mx-auto w-full">
                  <Icon icon="ph:magnifying-glass" />
                  <input
                    id="search-deployment"
                    type="search"
                    name="q"
                    placeholder="Search"
                    autofocus
                  />
                </label>
                <span class="text-xs">Search by Destination Account</span>
              </fieldset>

              {/* status filter */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                <legend class="fieldset-legend">Filter</legend>

                <div class="flex flex-col gap-2">
                  <label for="select-destination-type">Destination Type</label>
                  <select
                    id="select-destination-type"
                    name="destinationType"
                    class="select select-bordered w-full"
                  >
                    {DESTINATION_TYPE_OPTIONS.map((option) => (
                      <option
                        key={option.value || 'all'}
                        value={option.value}
                        selected={option.value === query.destinationType}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div class="flex flex-col gap-2">
                  <label for="select-status">Status</label>
                  <select
                    id="select-status"
                    name="status"
                    class="select select-bordered w-full"
                  >
                    <option disabled selected>
                      Select Status
                    </option>
                    {Object.entries(deploymentStatus[0]).map(
                      ([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ),
                    )}
                  </select>
                </div>
              </fieldset>

              {/* sort */}
              <fieldset class="fieldset bg-base-200 border-base-300 rounded-box flex w-full flex-col gap-4 border p-4">
                <legend class="fieldset-legend">Sort</legend>
                <select
                  id="select-sort"
                  name="sort"
                  class="select select-bordered w-full"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option
                      key={option.value}
                      value={option.value}
                      selected={option.value === `${query.sort}:${query.dir}`}
                    >
                      {option.label}
                    </option>
                  ))}
                </select>
              </fieldset>

              <div class="mt-4 flex justify-end gap-2">
                <button type="reset" class="btn btn-outline btn-compact">
                  Reset
                </button>
                <button type="submit" class="btn btn-neutral btn-compact">
                  Apply
                </button>
              </div>
            </form>
          </div>
        </dialog>

        {/* new deployment button */}
        <label
          for="drawer-add-deployment-form"
          class="btn btn-neutral btn-compact tooltip tooltip-top tooltip-end rounded-full"
          data-tip="New Deployment"
        >
          <IconCalendarPlus width={24} height={24} />
        </label>
      </div>
    </>
  );
};
