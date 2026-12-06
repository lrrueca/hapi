import { Icon } from "@/components/Icon";
import type { FC } from "hono/jsx";
import _ from "lodash";

const FreezerItem: FC<{ item: Freezer }> = ({ item }) => {
  return (
    <li class="p-4 pb-0 border border-gray-400 rounded ">
      <div class="*:leading-8 *:text-balance*
        [&_.label]:text-xs [&_.label]:border-t [&_.label]:w-full
        [&_.label]:text-gray-500 [&_.label]:border-gray-200
        md:[&_.label]:text-sm
        [&_.value]:font-semibold [&_.value]:text-gray-400
        flex flex-col md:flex-row gap-4
        ">
        <div class="basis-1/2">
          <div class="label border-none">Id:</div>
          <div class="value">{item.id}</div>
          <div class="label">Model:</div>
          <div class="text-gray-500 text-xl font-semibold leading-8 lg:text-2xl">{`${_.startCase(item.brand)} - ${_.startCase(item.model)}`}</div>
        </div>
        <div class="basis-1/2">
          <div class="label md:border-none">Barcode:</div>
          <div class="value">{item.barcode}</div>
          <div class="label">Capacity:</div>
          <div class="value">{`${item.capacity}${item.unit}`}</div>
          <div class="label">Year Model:</div>
          <div class="value">{item.yearModel}</div>
        </div>
      </div>
      {/* action-row */}
      <div class="border-t border-gray-200 h-16 content-center">
        <button class="btn btn-outline border-gray-500 text-gray-500">
          For Pullout
        </button>
      </div>
    </li>
  )
}

export const FreezerList: FC<{ accountId: string; items: Freezer[] }> = ({ accountId, items }) => {
  return (
    <ul class="grid grid-cols-1 gap-4">
      {/* top-row section */}
      <li class="flex flex-row items-center">
        <span>Freezers: {items.slice(0, 3).length}</span>
        <span
          class="ml-auto tooltip tooltip-top tooltip-end"
          data-tip="Deploy A Freezer"
        >
          <a href={`/distributor/deployments/destination-account/${accountId}`} class="btn btn-neutral">
            <Icon icon="ph:truck" />
          </a>
        </span>
      </li>

      {/* freezer list */}
      {items.slice(0, 3).map((item, idx) => (
        <FreezerItem item={item} key={idx} />
      ))}
    </ul>
  );
};
