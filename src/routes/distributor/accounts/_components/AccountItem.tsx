import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const AccountItem: FC<{ item: Account }> = ({ item }) => {
  return (
    <li class="item-row">
      <div class="item-body">
        <div>
          <div class="item-label item-label-id">
            {`Id: ${item.id}`}
            <span
              class="tooltip tooltip-top tooltip-start ml-2"
              data-tip="Copy"
            >
              <Icon icon="ph:copy-simple" width="16" />
            </span>
          </div>
          <div class="item-value item-value-highlight">{item.name}</div>
          <div class="item-value">{`${_.startCase(item.type)} \u00b7 ${item.isActive === true ? 'Active' : 'Idle'}`}</div>
        </div>
        <div>
          <div class="item-label">Phone:</div>
          <div class="item-value">{item.phone || '-'}</div>
          <div class="item-label">Address:</div>
          <div class="item-value">{item.addressLine1 || '-'}</div>
          <div class="item-value">{item.addressLine2 || '-'}</div>
        </div>
      </div>
      <div class="item-actions">
        <a
          href={`/distributor/accounts/${item.id}/manage`}
          class="tooltip tooltip-top tooltip-start"
          data-tip="Manage"
        >
          <Icon icon="ph:stack" />
        </a>
      </div>
    </li>
  );
};
