import { Icon } from "@/components/Icon.js";
import { useLayoutEffect, type FC } from "hono/jsx";
import { AccountEditItem } from "./AccountEditItem.js";
import _ from "lodash";

const Box1: FC<{ item: Account }> = ({ item }) => {
  return (
    <div
      class="flex flex-col gap-2
      [&_.label]:text-xs
      md:[&_.label]:text-sm
      [&_.label]:border-t
      [&_.label]:border-gray-200
      md:[&_.sm]:hidden
      [&_.value]:font-semibold
      md:[&_.value-id]:text-sm"
    >
      <span class="label border-none">Id:</span>
      <span class="value text-xs leading-5">{item.id}</span>
      <span class="label">Account Name:</span>
      <span class="value text-lg md:text-2xl font-bold">{item.name}</span>
      <span class="label">Account:</span>
      <span class="value">{_.startCase(item.type)}</span>
      <span class="label">Status:</span>
      <span class="value">{item.isActive === true ? "Active" : "Idle"}</span>
      <span class="label sm">Address:</span>
      <span class="value sm text-balance">{item.addressLine1}</span>
      <span class="value sm text-balance">{item.addressLine2}</span>
      <span class="label sm">Phone:</span>
      <span class="value sm">{item.phone}</span>
      <div
        class="flex flex-col gap-2 p-2 rounded bg-gray-50
        *:border-none
        [&>.value]:text-xs
        md:[&>.value]:text-sm
        lg:[&>.value]:text-base"
      >
        <span class="label">SAP Code:</span>
        <span class="value">{item.sapCode}</span>
        <span class="label">ISR Code:</span>
        <span class="value">{item.isrCode}</span>
      </div>
    </div>
  );
};

const Box2: FC<{ item: Account }> = ({ item }) => {
  return (
    <div
      class="hidden md:flex flex-col gap-2
      [&>.label]:text-sm
      [&>.label]:border-t
      [&>.label]:leading-4
      [&>.label]:border-gray-200
      [&>.value]:font-semibold"
    >
      <span class="label border-none">Phone:</span>
      <span class="value">{item.phone}</span>
      <span class="label">Address:</span>
      <span class="value text-balance">{item.addressLine1}</span>
      <span class="value text-balance">{item.addressLine2}</span>
    </div>
  );
};

const Box3: FC<{ item: Account }> = ({ item }) => {
  return (
    <div class="col-span-full">
      <div class="pt-4 flex flex-row items-center gap-2 border-t border-gray-200">
        <label
          for={`account-edit-form-${item.id}`}
          class="tooltip"
          data-tip="Edit"
        >
          <Icon icon="ph:note-pencil" />
        </label>

        <button class="tooltip" data-tip="Delete Account">
          <Icon icon="ph:eraser" />
        </button>
      </div>
    </div>
  );
};

const FreezerList: FC<{ items: Freezer[] }> = ({ items }) => {
  return (
    <ul class="grid grid-cols-1 gap-4">
      <li class="flex flex-row items-center">
        <span>Freezers: {items.slice(0, 3).length}</span>
        <span
          class="ml-auto tooltip tooltip-top tooltip-end"
          data-tip="Deploy A Freezer"
        >
          <button class="btn btn-neutral">
            <Icon icon="ph:truck" />
          </button>
        </span>
      </li>
      {items.slice(0, 3).map((item, idx) => (
        <li
          class="flex flex-col gap-2 p-4 bg-gray-50
          [&>.label]:text-xs
          md:[&>.label]:text-sm
          [&>.label]:border-t
          [&>.label]:border-gray-200
          [&>.value]:font-semibold"
          key={idx}
        >
          <span class="label border-none">Id:</span>
          <span class="value text-xs md:text-sm">{item.id}</span>
          <span class="label">Model:</span>
          <span class="value text-lg sm:text-2xl text-balance">{`${_.startCase(item.brand)} - ${_.startCase(item.model)}`}</span>
          <span class="value text-sm">
            {`${item.capacity}${item.unit}`} &middot; {`${item.yearModel}`}
          </span>
          <span class="label">Barcode:</span>
          <span class="value text-xs md:text-sm">{item.barcode}</span>
          <span class="pt-4 border-t border-gray-200">
            <button class="btn btn-outline border-gray-500 text-gray-500">
              For Pullout
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
};

const UserList: FC<{ items: User[] }> = ({ items }) => {
  return (
    <ul class="grid grid-cols-1 gap-4">
      <li class="flex flex-row items-center">
        <span>Users: {items.length}</span>
        <span
          class="ml-auto tooltip tooltip-top tooltip-end"
          data-tip="Add A User"
        >
          <button class="btn btn-neutral">
            <Icon icon="ph:user-plus" />
          </button>
        </span>
      </li>
      {items.map((item, idx) => (
        <li
          key={idx}
          class="grid grid-cols-1 md:grid-cols-2 md:gap-4 p-4 rounded bg-gray-50"
        >
          <div
            class="col-1 row-1 flex flex-col gap-2
            [&>.label]:text-xs
            md:[&>.label]:text-sm
            [&>.label]:border-t
            [&>.label]:border-gray-200
            [&>.value]:font-semibold
            [&>.value]:text-xs
            md:[&>.value]:text-sm
            lg:[&>.value]:text-base
            md:[&>.sm]:hidden"
          >
            <span class="label border-none">Id:</span>
            <span class="value leading-5 overflow-x-auto">{item.id}</span>
            <span class="label">Name:</span>
            <span class="text-lg md:text-2xl lg:text-3xl font-semibold">{`${item.firstName} ${item.middleName} ${item.lastName}`}</span>
            <span class="label">Role:</span>
            <span class="value">{_.startCase(item.role)}</span>
            <span class="label">Status:</span>
            <span class="value">
              {item.isActive === true ? "Active" : "Idle"}
            </span>
            <span class="label sm">Address:</span>
            <span class="value sm text-balance">{item.addressLine1}</span>
            <span class="value sm text-balance">{item.addressLine2}</span>
            <span class="label sm">Phone:</span>
            <span class="value sm">{item.phone}</span>
          </div>
          <div
            class="col-2 hidden md:flex flex-col gap-2
            [&>.label]:text-sm
            [&>.label]:border-t
            [&>.label]:border-gray-200
            [&>.value]:font-semibold
            [&>.value]:text-base"
          >
            <span class="label border-none">Phone:</span>
            <span class="value leading-5">{item.phone}</span>
            <span class="label">Address:</span>
            <span class="value text-balance">{item.addressLine1}</span>
            <span class="value text-balance">{item.addressLine2}</span>
          </div>
          <div class="col-span-full flex flex-row items-center gap-2 pt-4 border-t border-gray-200">
            <button class="tooltip" data-tip="Edit">
              <Icon icon="ph:note-pencil" />
            </button>
            <button class="tooltip" data-tip="Delete">
              <Icon icon="ph:eraser" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
};

export const AccountPage: FC<{
  item: { account: Account; users: User[]; freezers: Freezer[] };
}> = ({ item }) => {
  return (
    <div class="flex flex-col gap-4">
      <div class="tabs tabs-box">
        {/* details-section */}
        <input
          type="radio"
          name="tab"
          class="tab"
          aria-label="Details"
          checked
        />
        <div class="tab-content bg-base-100 border-base-300 p-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Box1 item={item.account} />
            <Box2 item={item.account} />
            <Box3 item={item.account} />
          </div>
          {/* drawers components */}
          <AccountEditItem item={item.account} />
        </div>

        {/* freezers-section */}
        <input type="radio" name="tab" class="tab" aria-label="Freezers" />
        <div class="tab-content bg-base-100 border-base-300 p-4">
          <FreezerList items={item.freezers} />
        </div>

        <input type="radio" name="tab" class="tab" aria-label="Users" />
        <div class="tab-content bg-base-100 border-base-300 p-4">
          <UserList items={item.users} />
        </div>
      </div>
    </div>
  );
};
