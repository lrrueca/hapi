import type { FC } from "hono/jsx";
import { AccountItem } from "./AccountItem.js";

export const AccountList: FC<{ items: Account[] }> = ({ items }) => {
  return (
    <ul class="grid grid-cols-1 gap-4">
      {items.map((item) => (
        <AccountItem item={item} />
      ))}
    </ul>
  );
};
