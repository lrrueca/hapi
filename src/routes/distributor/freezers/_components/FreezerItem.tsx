import { CopyButton } from '@components/CopyButton';
import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import {
  FREEZER_DEPLOYMENT_STATUS_LABELS,
  type FreezerDataProps,
} from '../freezers.handler';
import { FreezerEditItem } from './FreezerEditItem';

export const FreezerItem: FC<{ item: FreezerDataProps }> = ({ item }) => {
  const { freezer, deployment, account } = item;

  return (
    <>
      <li class="item-row">
        <div class="item-body">
          <div>
            <div class="item-label item-label-id">
              {`ID: ${freezer.id}`}
              <CopyButton value={freezer.id} />
            </div>
            <div class="item-value item-value-highlight">
              {`${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
            </div>
            <div class="item-label">Barcode:</div>
            <div class="item-value">{freezer.barcode}</div>
            <div class="item-label">Capacity Unit:</div>
            <div class="item-value">{`${freezer.capacity}${freezer.unit}`}</div>
            <div class="item-label">Year Model:</div>
            <div class="item-value">{freezer.yearModel}</div>
            <div class="item-label">Status:</div>
            <div class="item-value">
              {FREEZER_DEPLOYMENT_STATUS_LABELS[deployment.status]}
            </div>
            <div class="item-label">Deployment Date:</div>
            <div class="item-value">{deployment.date}</div>
          </div>
          <div>
            <div class="item-label">Account:</div>
            <div class="item-value">{account.name}</div>
            <div class="item-label">Account ID:</div>
            <div class="item-value">{account.id}</div>
            <div class="item-label">Account Type:</div>
            <div class="item-value">{_.startCase(account.type)}</div>
            <div class="item-label">Status:</div>
            <div class="item-value">{account.isActive ? 'Active' : 'Idle'}</div>
            <div class="item-label">Phone:</div>
            <div class="item-value">{account.phone}</div>
            <div class="item-label">Address:</div>
            <div class="item-value">{account.addressLine1}</div>
            <div class="item-value">{account.addressLine2}</div>
          </div>
        </div>
        <div class="item-actions">
          <span class="tooltip" data-tip="Edit">
            <label for={`freezer-edit-form-${freezer.id}`}>
              <Icon icon="ph:note-pencil" />
            </label>
          </span>
          <span class="tooltip" data-tip="Delete">
            <button
              type="button"
              aria-label="Delete"
              hx-delete={`/distributor/freezers/${freezer.id}`}
              hx-target="#freezer-list-wrap"
              hx-swap="outerHTML"
              hx-confirm="Delete this freezer? This cannot be undone."
            >
              <Icon icon="ph:eraser" />
            </button>
          </span>
        </div>
      </li>

      {/* account edit form drawer component */}
      <FreezerEditItem item={freezer} />
    </>
  );
};
