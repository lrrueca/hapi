import type { FC } from 'hono/jsx';
import { AccountItem } from './AccountItem';

/**
 * Account list.
 *
 * Rendered as a fragment with `id="account-list"` so HTMX can swap the whole
 * list in place after create/update/delete without re-rendering the page.
 *
 * `query` carries the current filter / sort / page state and is forwarded to
 * each item so mutation requests (edit / delete) preserve the applied view.
 */
export const AccountList: FC<{ items: Account[]; query?: string }> = ({
    items,
    query = '',
}) => {
    return (
        <ul id="account-list" class="account-list">
            {items.length === 0 ? (
                <li class="account-item px-4 py-6 text-center text-gray-400">
                    No accounts found.
                </li>
            ) : (
                items.map((item) => (
                    <AccountItem key={item.id} item={item} query={query} />
                ))
            )}
        </ul>
    );
};
