import type { FC } from 'hono/jsx';
import type { FreezerDataProps } from '../freezers.handler';
import { FreezerItem } from './FreezerItem';

export const FreezerList: FC<{ items: FreezerDataProps[] }> = ({ items }) => {
  return (
    <>
      <ul id="freezer-list" class="item-list">
        {items.length === 0 ? (
          <li class="text-base-content/60 flex justify-center py-8 text-center">
            No record found.
          </li>
        ) : (
          items.map((item) => <FreezerItem item={item} />)
        )}
      </ul>
    </>
  );
};
