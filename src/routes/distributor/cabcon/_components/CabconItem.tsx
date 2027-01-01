import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import { CabconEditItem } from './CabconEditItem';

export const CabconItem: FC<{ item: Cabcon }> = ({ item }) => {
  return (
    <>
      <li class="item-row">
        <div class="item-body">
          <div>
            <div class="item-label item-label-id">{`ID: ${item.id}`}</div>
            <div class="item-value item-value-highlight">{item.codeMonth}</div>
            <div class="item-label">Status:</div>
            <div class="item-value">
              {item.status === true ? 'Open' : 'Closed'}
            </div>
          </div>
          <div>
            <div class="item-label">Start Date:</div>
            <div class="item-value">{item.startDate}</div>
            <div class="item-label">End Date:</div>
            <div class="item-value">{item.endDate}</div>
          </div>
        </div>
        <div class="item-actions">
          <span class="tooltip" data-tip="Edit">
            <label for={`cabcon-edit-form-${item.id}`}>
              <Icon icon="ph:note-pencil" />
            </label>
          </span>
          <span class="tooltip" data-tip="Delete">
            <button
              type="button"
              aria-label="Delete"
              hx-delete={`/distributor/cabcon/code/${item.id}`}
              hx-target="#cabcon-list-wrap"
              hx-swap="outerHTML"
              hx-confirm="Delete this cabcon code? This cannot be undone."
            >
              <Icon icon="ph:eraser" />
            </button>
          </span>
        </div>
      </li>

      {/* account edit form drawer component */}
      <CabconEditItem item={item} />
    </>
  );
};
