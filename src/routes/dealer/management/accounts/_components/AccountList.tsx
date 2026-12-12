import type { FC } from 'hono/jsx';
import { AccountItem } from './AccountItem';

export const AccountList: FC<{ items: Account[] }> = ({ items }) => {
    return (
        <ul class="account-list">
            {items.map((item) => (
                <AccountItem item={item} />
            ))}
        </ul>
    );
};
