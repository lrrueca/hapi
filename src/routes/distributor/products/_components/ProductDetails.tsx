import { Icon } from "@components/Icon";
import type { FC } from "hono/jsx";
import _ from "lodash";

export const ProductDetails: FC<{ item: Product }> = ({ item }) => {
  return (
    <>
      <div class="px-2 rounded bg-base-100">
        {/* product details */}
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
            <div class="value">{`Brand \u00b7 ${_.startCase(item.brand)}`}</div>
            <div class="value">{item.description}</div>
          </div>
          <div class="basis-1/2 border-t border-gray-200 md:border-none">
            <div class="label border-none">Packaging:</div>
            <div class="value">{`${item.weight}${item.weightUnit} \u00b7 ${item.packaging}`}</div>
            <div class="label">Price:</div>
            <div class="value">{`₱${item.price} ${item.currency}`}</div>
            <div class="label">Badge:</div>
            <div class="value">{item.badge}</div>
            <div class="label">Availability:</div>
            <div class="value">{item.isAvailable === true ? "Available" : "Unavailable"}</div>
            <div class="label">Date Start:</div>
            <div class="value">{item.createdAt}</div>
            <div class="label">Updated At:</div>
            <div class="value">{item.updatedAt}</div>
          </div>
        </div>
        {/* actions */}
        <div class="border-t border-gray-200 h-10 content-end">
          <label for={`product-edit-form-${item.id}`} class="tooltip" data-tip="Edit" >
            <Icon icon="ph:note-pencil" />
          </label>
          <button class="tooltip" data-tip="Delete Product">
            <Icon icon="ph:eraser" />
          </button>
        </div>
      </div>
    </>
  );
};
