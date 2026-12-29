import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { PulloutWithAccounts } from '../pullout.handler';
import { PulloutEditItem } from './PulloutEditItem';

export const PulloutItem: FC<{ item: PulloutWithAccounts }> = ({ item }) => {
  const { pullout, destination, freezers } = item;

  return (
    <>
      <li class="item-row">
        <div class="item-body">
          <div>
            <div class="item-label">Pullout Date:</div>
            <div class="item-value">{String(pullout.deploymentDate)}</div>
            <div class="item-label">Id: {pullout.id}</div>
            <div class="item-value item-value-highlight">{destination?.name}</div>
            <div class="item-label">Status:</div>
            <div class="item-value">{_.startCase(pullout.status)}</div>
          </div>
          <div>
            <div class="item-label">Freezers:</div>
            <div class="item-value">{`${freezers.length} Total`}</div>
            <div class="item-label">Phone:</div>
            <div class="item-value">{destination?.phone}</div>
            <div class="item-label">Address:</div>
            <div class="item-value">{pullout.destinationAddressLine1}</div>
            <div class="item-value">{pullout.destinationAddressLine2}</div>
          </div>
        </div>
        <div class="item-actions">
          <span class="tooltip" data-tip="Edit">
            <label for={`pullout-edit-form-${pullout.id}`}>
              <Icon icon="ph:note-pencil" />
            </label>
          </span>
          <span>
            <button class="tooltip" data-tip="Delete">
              <Icon icon="ph:eraser" />
            </button>
          </span>
        </div>
      </li >

      {/* pullout edit form drawer component */}
      < PulloutEditItem item={item} />
    </>
  );
};
