import type { FC } from 'hono/jsx';
import { CabconItem } from './CabconItem';

export const CabconList: FC<{ items: Cabcon[] }> = ({ items }) => {
    return (
        <>
            <ul class="cabcon-list">
                {items.map((item) => (
                    <CabconItem item={item} />
                ))}
            </ul>
        </>
    );
};
