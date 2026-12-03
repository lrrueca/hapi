import { Icon } from "@components/Icon";
import type { FC } from "hono/jsx";
import _ from "lodash";
import { AccountEditItem } from "./AccountEditItem";

export const AccountItem: FC<{ item: Account }> = ({ item }) => {
  return (
    <>
      <li class="p-4 pb-0 rounded bg-base-100">
        <div class="
          [&_.label]:text-xs md:[&_.label]:text-sm [&_.label]:text-gray-500 [&_.label]:leading-8
          [&_.value]:font-semibold [&_.value]:leading-8
          flex flex-col md:flex-row gap-4
          ">
          <div class="basis-1/2">
            <div class="label">
              <span>
                {`Id: ${item.id}`}
              </span>
              <span class="ml-2 tooltip tooltip-top tooltip-start" data-tip="Copy">
                <Icon icon="ph:copy-simple" width="16"/>
              </span>
            </div>
            <div class="value text-xl lg:text-2xl text-balance">{item.name}</div>
            <div class="value text-gray-400">{`${_.startCase(item.type)} \u00b7 ${item.isActive === true ? "Active" : "Idle"}`}</div>
            <div class="value text-gray-400">Lorem Owner Name</div>
          </div>
          <div class="basis-1/2 border-t border-gray-200 md:border-none">
            <div class="label">Address:</div>
            <div class="value text-gray-400">{item.addressLine1}</div>
            <div class="value text-gray-400">{item.addressLine2}</div>
            <div class="label w-full border-t border-gray-200">Phone:</div>
            <div class="value text-gray-400">{item.phone}</div>
          </div>
        </div>
        <div class="border-t border-gray-200 h-10 content-end">
          <a href={`/distributor/accounts/${item.id}/manage`} class="tooltip tooltip-top tooltip-start" data-tip="Manage">
            <Icon icon="ph:stack"/>
          </a>
        </div>
      </li>

      {/* account edit form drawer component */}
      <AccountEditItem item={item} />
    </>
  );
};
