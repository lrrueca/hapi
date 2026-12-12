import type { FC } from 'hono/jsx';
import type { FreezerDataProps } from '../freezers.handler';
import { FreezerItem } from './FreezerItem';

export const FreezerList: FC<{ items: FreezerDataProps[] }> = ({ items }) => {
    return (
        <>
            <ul class="freezer-list">
                {items.map((item) => (
                    <FreezerItem item={item} />
                ))}
            </ul>
        </>
    );
};
