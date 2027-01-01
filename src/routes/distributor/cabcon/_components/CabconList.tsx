import type { FC } from 'hono/jsx';
import { CabconItem } from './CabconItem';

export const CabconList: FC<{ items: Cabcon[] }> = ({ items }) => {
  return (
    <>
      <ul id="cabcon-list" class="item-list">
        {items.length === 0 ? (
          <li class="text-base-content/60 flex justify-center py-8 text-center">
            No record found.
          </li>
        ) : (
          items.map((item) => <CabconItem item={item} />)
        )}
      </ul>
    </>
  );
};
