import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';
import _ from 'lodash';
import type { DeploymentWithAccounts } from '../deployments.handler';

/**
 * Format a date value as `Dec 12 2026, Wed` for end users. UTC-pinned so
 * a stored midnight-UTC calendar date renders as the same day on any
 * server timezone. Falls back to the raw value if it does not parse.
 */
export const formatDeploymentDate = (value: Date | string): string => {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return String(value);
  const parts = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    weekday: 'short',
    timeZone: 'UTC',
  }).formatToParts(date);
  const part = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? '';
  return `${part('month')} ${part('day')} ${part('year')}, ${part('weekday')}`;
};

export const DeploymentItem: FC<{ item: DeploymentWithAccounts }> = ({
  item,
}) => {
  const { deployment, destination, freezers, receivedCount } = item;

  return (
    <>
      <li class="item-row">
        <div class="item-body">
          <div>
            <div class="item-label item-label-id">Id:</div>
            <div class="item-value">{deployment.id}</div>
            <div class="item-label">Deployment Date:</div>
            <div class="item-value">
              {formatDeploymentDate(deployment.deploymentDate)}
            </div>
            <div class="item-label">Destination:</div>
            <div class="item-value item-value-highlight">
              {destination?.name}
            </div>
            <div class="item-value">{_.startCase(destination?.type)}</div>
            <div class="item-label">Status:</div>
            <div class="item-value">{_.startCase(deployment.status)}</div>
            <div class="item-label">Freezers:</div>
            <div class="item-value">{`${receivedCount} / ${freezers.length} received`}</div>
          </div>
          <div>
            <div class="item-label">Phone:</div>
            <div class="item-value">{destination?.phone}</div>
            <div class="item-label">Address:</div>
            <div class="item-value">{deployment.destinationAddressLine1}</div>
            <div class="item-value">{deployment.destinationAddressLine2}</div>
          </div>
        </div>
        <div class="item-actions">
          <span class="tooltip" data-tip="Edit">
            <a href={`/distributor/deployments/details/${deployment.id}`}>
              <Icon icon="ph:note-pencil" />
            </a>
          </span>
          <span>
            <button class="tooltip" data-tip="Delete">
              <Icon icon="ph:eraser" />
            </button>
          </span>
        </div>
      </li>
    </>
  );
};
