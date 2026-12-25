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
    <ul id="account-list" class="account-list">
      {items.length === 0 ? (
        <li class="account-item px-4 py-6 text-center text-gray-400">
          No accounts found.
        </li>
      ) : (
        items.map((item) => <AccountItem key={item.id} item={item} />)
      )}
    </ul>
  );
};
