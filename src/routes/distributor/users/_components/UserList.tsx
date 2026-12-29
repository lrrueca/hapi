import type { FC } from "hono/jsx";
import type { UserWithAccount } from "../users.handler";
import { UserItem } from "./UserItem";

export const UserList: FC<{ items: UserWithAccount[] }> = ({ items }) => {
  return (
    <>
      <ul id="user-list" class="item-list">
        {items.map((item) => (
          <UserItem item={item} />
        ))}
      </ul>
    </>
  );
};
