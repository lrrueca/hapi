import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

/**
 * One freezer row in a deployment's freezer list. Shared by the
 * details page (staged in the DOM until Update Deployment commits
 * them) and the destination-account draft page (DOM-only items
 * until Submit creates the deployment). Rows carry hidden
 * `freezerId`/`received` fields so add/remove re-render the whole
 * list server-side and the header counts stay accurate.
 */
export const DeploymentDetailFreezerItem: FC<{
  item: DeploymentItem;
  mode?: 'details' | 'draft';
  deploymentId?: string;
}> = ({ item, mode = 'details', deploymentId }) => {
  const { freezer, received } = item;
  return (
    <li class="mt-4 rounded border border-gray-200 p-4 py-0 pt-4">
      <div class="item-body">
        <div>
          <div class="item-label item-label-id">Id: {freezer.id}</div>
          <div class="item-value item-value-highlight">
            {`${freezer.capacity}${freezer.unit} ${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
          </div>
          <div class="item-value">
            {' '}
            {received ? 'Received' : 'Not received'}{' '}
          </div>
        </div>
        <div>
          <div class="item-label">Barcode:</div>
          <div class="item-value break-all">{freezer.barcode}</div>
          <div class="item-label">Year Model:</div>
          <div class="item-value">{freezer.yearModel}</div>
        </div>
      </div>

      <div class="item-actions">
        <input type="hidden" name="freezerId" value={freezer.id} />
        <input type="hidden" name="received" value={received ? '1' : '0'} />
        {mode === 'draft' ? (
          <button
            type="button"
            hx-delete="/distributor/deployments/freezer/delete"
            hx-vals={JSON.stringify({ id: freezer.id })}
            hx-target="#deployment-items"
            hx-swap="outerHTML"
            hx-include="#deployment-items"
            class="tooltip tooltip-top tooltip-start"
            data-tip="Remove from list"
          >
            <Icon icon="ph:eraser" />
          </button>
        ) : (
          <button
            type="button"
            hx-delete={`/distributor/deployments/details/${deploymentId}/freezer/remove`}
            hx-vals={JSON.stringify({ id: freezer.id })}
            hx-target="#deployment-details-items"
            hx-swap="outerHTML"
            hx-include="#deployment-details-items"
            class="tooltip tooltip-top tooltip-start"
            data-tip="Remove from list"
          >
            <Icon icon="ph:eraser" />
          </button>
        )}
      </div>
    </li>
  );
};
