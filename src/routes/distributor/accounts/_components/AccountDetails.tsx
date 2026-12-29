import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';

/** Format a date value (Date or string) as a readable date string. */
const formatDate = (value: Date | string): string => {
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Account details panel for the manage page.
 *
 * The wrapper carries a per-account id (`account-details-<accountId>`) so the
 * edit drawer's PUT can swap a freshly-rendered panel back into place.
 */
export const AccountDetails: FC<{ item: Account }> = ({ item }) => {
  return (
    <>
      <div id={`account-details-${item.id}`} class="item-row">
        {/* account details */}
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
            <div class="item-label">SAP Code:</div>
            <div class="item-value">{item.sapCode || '-'}</div>
            <div class="item-label">ISR Code:</div>
            <div class="item-value">{item.isrCode || '-'}</div>
            <div class="item-label">Date Start:</div>
            <div class="item-value">{formatDate(item.createdAt)}</div>
            <div class="item-label">Updated At:</div>
            <div class="item-value">{formatDate(item.updatedAt)}</div>
          </div>
        </div>
        {/* actions */}
        <div class="item-actions">
          {item.type === 'dealer' && (
            <label
              for={`drawer-add-hapistore-form-${item.id}`}
              class="tooltip"
              data-tip="Add Hapistore"
            >
              <Icon icon="ph:plus" />
            </label>
          )}
          <label
            for={`account-edit-form-${item.id}`}
            class="tooltip"
            data-tip="Edit"
          >
            <Icon icon="ph:note-pencil" />
          </label>

          <button
            type="button"
            hx-delete={`/distributor/accounts/${item.id}`}
            hx-confirm={`Delete account "${item.name}"?`}
            hx-vals={JSON.stringify({ variant: 'details' })}
            hx-target="closest li"
            hx-swap="outerHTML"
            class="tooltip"
            data-tip="Delete Account"
          >
            <Icon icon="ph:eraser" />
          </button>
        </div>
      </div>
    </>
  );
};
