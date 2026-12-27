import type { FC } from 'hono/jsx';
import _ from 'lodash';
import { deploymentStatus } from '@lib/config/deployment.config';

export const DestinationAccountPage: FC<{ account: Account }> = ({
  account,
}) => {
  return (
    <div>
      <div class="ml-auto w-fit text-gray-500">
        <a
          href={`/distributor/accounts/${account.id}/manage`}
          class="btn btn-md btn-outline rounded-full border-gray-400"
        >
          <span class="font-bold">To Account</span>
        </a>
      </div>

      <div class="deployment-item row-span-full mt-4">
        {/* account-section */}
        <div class="flex flex-col p-2 md:flex-row md:gap-4">
          <div class="md:basis-1/2">
            <div class="list-label border-none">Id: {account.id}</div>
            <div class="value value-highlight">{account.name}</div>
            <div class="value">{_.startCase(account.type)}</div>
          </div>
          <div class="md:basis-1/2">
            <div class="list-label">Phone</div>
            <div class="value">{account.phone}</div>
            <div class="list-label">Address:</div>
            <div class="value">{account.addressLine1}</div>
            <div class="value">{account.addressLine2}</div>
          </div>
        </div>

        {/* form-section*/}
        <div class="flex w-full flex-col rounded border-gray-200 bg-gray-50 p-4 **:font-normal md:flex-row md:gap-4">
          <form
            action="/distributor/deployments/freezer/search"
            method="get"
            hx-get="/distributor/deployments/freezer/search"
            hx-target="#add-freezer"
            hx-swap="outerHTML"
            class="*:block md:basis-1/2"
          >
            <label for="deployment-status" class="label border-none">
              Deployment Status
            </label>
            <select id="deployment-status" class="input">
              {Object.entries(deploymentStatus[0]).map(([value, label], i) => (
                <option key={value} value={value} selected={i === 0}>
                  {label}
                </option>
              ))}
            </select>

            <label for="search-freezer" class="label border-none">
              Search Freezer
            </label>
            <input
              id="search-freezer"
              name="id"
              type="search"
              class="input"
              placeholder="Enter freezer id"
              required
            />
            <div class="my-4 mb-2 flex flex-row justify-evenly gap-2 *:w-[8ch]">
              <button
                type="submit"
                class="btn btn-sm md:btn-md btn-outline border-gray-400 text-gray-400"
              >
                Search
              </button>
              <button
                type="reset"
                class="btn btn-sm md:btn-md btn-outline ml-4 border-gray-400 text-gray-400"
              >
                Clear
              </button>
              <button
                type="submit"
                class="btn btn-sm md:btn-md btn-neutral ml-4"
              >
                Submit
              </button>
            </div>
          </form>
          <div id="add-freezer" class="md:basis-1/2" />
        </div>

        {/* freezer-list-section */}
        <div class="basis-full">
          <ul id="deployment-items" class="mt-2">
            <li>Freezer List: 0</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
