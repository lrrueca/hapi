import type { FC } from 'hono/jsx';
import { AccountItem } from './AccountItem';

/**
 * Account list.
 *
 * Rendered as a fragment with `id="account-list"` so HTMX can swap the whole
 * list in place after create/update/delete without re-rendering the page.
 *
 */
export const AccountList: FC<{ items: Account[] }> = ({ items }) => {
  return (
    <ul id="account-list" class="item-list">
      {items.length === 0 ? (
        <li class="item-row item-row-none">
          No accounts found.
        </li>
      ) : (
        items.map((item) => <AccountItem key={item.id} item={item} />)
      )}
    </ul>
  );
};
