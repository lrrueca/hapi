import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

export const DeploymentDetailFreezerItem: FC<{
  item: DeploymentItem;
  deploymentId: string;
}> = ({ item, deploymentId }) => {
  const { freezer, received } = item;
  return (
    <li class="p-4 pt-4 py-0 mt-4 rounded border border-gray-200">
      <div class="item-body">
        <div>
          <div class="item-label item-label-id">Id: {freezer.id}</div>
          <div class="item-value item-value-highlight">
            {`${freezer.capacity}${freezer.unit} ${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
          </div>
          <div class="item-value"> {received ? 'Received' : 'Not received'} </div>
        </div>
        <div>
          <div class="item-label">Barcode:</div>
          <div class="item-value break-all">{freezer.barcode}</div>
          <div class="item-label">Year Model:</div>
          <div class="item-value">{freezer.yearModel}</div>
        </div>
      </div>

      <div class="item-actions">
        <button
          type="button"
          hx-delete={`/distributor/deployments/details/${deploymentId}/freezer/${item.id}`}
          hx-target="closest li"
          hx-swap="outerHTML"
          class="tooltip tooltip-top tooltip-start"
          data-tip="Remove from list"
        >
          <Icon icon="ph:eraser" />
        </button>
      </div>
    </li>
  );
};
