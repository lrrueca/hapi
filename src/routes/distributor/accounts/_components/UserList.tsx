import { Icon } from "@/components/Icon";
import type { FC } from "hono/jsx";
import _ from "lodash";

const UserItem: FC<{ item: User }> = ({item}) => {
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
          <div class="text-gray-500 text-xl font-semibold leading-8 lg:text-2xl">
            {`${item.firstName} ${item.middleName} ${item.lastName}`}
          </div>
          <div class="label">Role:</div>
          <div class="value">{item.role}</div>
          <div class="label">Status:</div>
          <div class="value">{item.isActive === true ? "Active" : "Idle"}</div>
       </div>
        <div class="basis-1/2">
          <div class="label md:border-none">Address:</div>
          <div class="value">{item.addressLine1}</div>
          <div class="value">{item.addressLine2}</div>
          <div class="label">Phone:</div>
          <div class="value">{item.phone}</div>
       </div>
      </div>

      {/* action row  */}
      <div class="border-t border-gray-200 h-16 content-center">
        <button class="btn btn-outline border-gray-500 text-gray-500">
          For Pullout
        </button>
      </div>
  </li>
 )
}

export const UserList: FC<{ items: User[] }> = ({ items }) => {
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
        <UserItem key={idx} item={item}/>
      ))}
    </ul>
  );
};
