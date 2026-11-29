import { Icon } from "@/components/Icon.js";
import type { FC } from "hono/jsx";
import _ from "lodash";
import { AccountEditItem } from "./AccountEditItem.js";

export const AccountItem: FC<{ item: Account }> = ({ item }) => {
  return (
    <>
      <li class="grid grid-cols-1 md:grid-cols-2 grid-rows-[1ft_1ft_30px] md:grid-rows-[1fr_50px] gap-2 border-gray-200 rounded bg-base-100 p-4">
        {/* box-1 */}
        <div class="col-1 row-1 flex flex-col gap-2 px-4">
          <span class="text-xs md:text-sm">{`ID: ${item.id}`}</span>
          <span class="text-lg lg:text-2xl font-bold">{item.name}</span>
          <span class="text-xs border-t border-gray-200">Account Type:</span>
          <span class="text-sm font-semibold">{_.startCase(item.type)}</span>
          <span class="text-xs border-t border-gray-200">Address:</span>
          <span class="text-sm text-balance font-semibold">
            {item.addressLine1}
          </span>
          <span class="text-sm text-balance font-semibold">
            {item.addressLine2}
          </span>
          <span class="text-xs border-t border-gray-200 md:hidden">Phone:</span>
          <span class="text-sm font-semibold text-balance md:hidden">
            {item.phone}
          </span>
          <span class="text-xs border-t border-gray-200 md:hidden">
            Status:
          </span>
          <span class="text-sm text-balance font-semibold md:hidden">
            {item.isActive ? "Active" : "Idle"}
          </span>
        </div>

        {/* box-2 - small devices */}
        <div class="md:hidden collapse bg-base-100">
          <input type="checkbox" class="peer" />
          <div class="collapse-title p-0 px-4 mb-4 flex flex-row items-center btn btn-outline w-full border-gray-500 text-gray-500 peer-checked:[&_.icon-open]:hidden peer-checked:[&_.icon-close]:block">
            <span class="icon-open">
              <span class="flex flex-row items-center gap-1">
                <Icon icon="ph:arrow-line-down" width="16" />
                <span class="text-sm">More</span>
              </span>
            </span>
            <span class="icon-close hidden">
              <span class="flex flex-row items-center gap-1">
                <Icon icon="ph:arrow-line-up" width="16" />
                <span class="text-sm">Less</span>
              </span>
            </span>
          </div>
          <div class="collapse-content p-0">
            <div class="flex flex-col gap-2 p-4 bg-gray-100 text-xs">
              <span class="text-xs">SAP Code:</span>
              <span class="text-sm font-semibold">{item.isrCode}</span>
              <span class="text-xs border-t border-gray-200">ISR Code:</span>
              <span class="text-sm font-semibold">{item.sapCode}</span>
              <span class="text-xs border-t border-gray-200">
                Enlisted Date:
              </span>
              <span class="text-sm font-semibold">{item.createdAt}</span>
            </div>
          </div>
        </div>

        {/* box-2 - medium to large devices */}
        <div class="hidden col-1 md:col-2 md:row-1 md:flex flex-col gap-2 p-4 bg-gray-100 text-xs md:text-base">
          <span class="text-xs hidden md:block">Status:</span>
          <span class="text-sm text-balance font-semibold hidden md:block">
            {item.isActive ? "Active" : "Idle"}
          </span>
          <span class="text-xs border-t border-gray-200 hidden md:block">
            Phone:
          </span>
          <span class="text-sm font-semibold text-balance hidden md:block">
            {item.phone}
          </span>
          <span class="text-xs border-t border-gray-200">SAP Code:</span>
          <span class="text-sm font-semibold">{item.isrCode}</span>
          <span class="text-xs border-t border-gray-200">ISR Code:</span>
          <span class="text-sm font-semibold">{item.sapCode}</span>
          <span class="text-xs border-t border-gray-200">Enlisted Date:</span>
          <span class="text-sm font-semibold">{item.createdAt}</span>
        </div>

        {/* box-3 */}
        <div class="col-span-full row-3 md:row-2 flex flex-row gap-2 items-center border-t border-gray-200 p-4">
          <a
            class="tooltip"
            data-tip="Manage"
            href={`/distributor/accounts/${item.id}/manage`}
          >
            <Icon icon="ph:stack" />
          </a>
          <div class="tooltip" data-tip="Edit">
            <label for={`account-edit-form-${item.id}`}>
              <Icon icon="ph:note-pencil" />
            </label>
          </div>

          <button class="tooltip" data-tip="Delete">
            <Icon icon="ph:eraser" />
          </button>
        </div>
      </li>

      {/* account edit form drawer component */}
      <AccountEditItem item={item} />
    </>
  );
};
