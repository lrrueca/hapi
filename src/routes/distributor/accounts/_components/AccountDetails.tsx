import { Icon } from "@components/Icon";
import type { FC } from "hono/jsx";
import _ from "lodash";

export const AccountDetails: FC<{ item: Account }> = ({ item }) => {
  return (
    <>
      <div class="px-2 rounded bg-base-100">
        {/* account details */}
        <div class="*:leading-8 *:text-balance* *:text-gray-400
          [&_.label]:text-xs [&_.label]:border-t [&_.label]:w-full
          [&_.label]:text-gray-500 [&_.label]:border-gray-200
          md:[&_.label]:text-sm
          [&_.value]:font-semibold
          flex flex-col md:flex-row gap-4
          ">
          <div class="basis-1/2">
            <div class="label border-none">
              <span>{`Id: ${item.id}`}</span>
              <span class="ml-2 tooltip tooltip-top tooltip-start" data-tip="Copy">
                <Icon icon="ph:copy-simple" width="16" />
              </span>
            </div>
            <div class="text-gray-500 text-xl font-semibold leading-8 lg:text-2xl">{item.name}</div>
            <div class="value">{`${_.startCase(item.type)} \u00b7 ${item.isActive === true ? "Active" : "Idle"}`}</div>
            <div class="value">Lorem Owner Name</div>
          </div>
          <div class="basis-1/2 border-t border-gray-200 md:border-none">
            <div class="label border-none">Address:</div>
            <div class="value">{item.addressLine1}</div>
            <div class="value">{item.addressLine2}</div>
            <div class="label">Phone:</div>
            <div class="value">{item.phone}</div>
            <div class="label">ISR Code:</div>
            <div class="value">{item.isrCode}</div>
            <div class="label">SAP Code:</div>
            <div class="value">{item.sapCode}</div>
            <div class="label">Date Start:</div>
            <div class="value">{item.createdAt}</div>
            <div class="label">Updated At:</div>
            <div class="value">{item.updatedAt}</div>
          </div>
        </div>
        {/* actions */}
        <div class="border-t border-gray-200 h-10 content-end">
          <label for={`account-edit-form-${item.id}`} class="tooltip" data-tip="Edit" >
            <Icon icon="ph:note-pencil" />
          </label>
          <button class="tooltip" data-tip="Delete Account">
            <Icon icon="ph:eraser" />
          </button>
        </div>
      </div>
    </>
  );
};
