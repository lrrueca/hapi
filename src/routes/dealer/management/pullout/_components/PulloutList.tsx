import type { FC } from 'hono/jsx';
import type { PulloutWithAccounts } from '../pullout.handler';
import { PulloutItem } from './PulloutItem';

export const PulloutList: FC<{ items: PulloutWithAccounts[] }> = ({
    items,
}) => {
    return (
        <>
            <ul class="pullout-list">
                {items.map((item) => (
                    <PulloutItem item={item} />
                ))}
            </ul>
        </>
    );
};
