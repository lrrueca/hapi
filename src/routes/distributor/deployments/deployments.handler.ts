import { deploymentStatus } from '@lib/config/deployment.config';
import seed from '@lib/seed/index.flat.json' with { type: 'json' };
import freezerSeed from '@lib/seed/freezer.flat.json' with { type: 'json' };
import deployments from '@lib/seed/deployments.json' with { type: 'json' };

export type DeploymentWithAccounts = {
  deployment: Deployment;
  origin: Account | undefined;
  destination: Account | undefined;
  freezers: Freezer[];
  receivedCount: number;
  items: DeploymentItem[];
};

// SAFETY: JSON seed data shape matches Account type (validated by seed scripts)
const seedAccounts = seed.accounts as unknown as Account[];
const accountsById = new Map(
  seedAccounts.map((account) => [account.id, account]),
);
// SAFETY: JSON seed data shape matches Freezer type (validated by seed scripts)
const seedFreezers = freezerSeed.freezers as unknown as Freezer[];
const freezersById = new Map(
  seedFreezers.map((freezer) => [freezer.id, freezer]),
);
// SAFETY: JSON seed data shape matches Deployment type (validated by seed scripts)
const seedDeployments = deployments as unknown as Deployment[];

// Mutable in-memory working copy of the seed. The details page writes
// (status updates, freezer add/remove) mutate this copy until PostgreSQL
// wiring lands; changes do not survive a server restart.
const deploymentStore: Deployment[] = JSON.parse(
  JSON.stringify(seedDeployments),
) as Deployment[];

const VALID_DEPLOYMENT_STATUSES = new Set(Object.keys(deploymentStatus[0]));

export type DeploymentSortKey = 'deployment_date' | 'created_at';
export type DeploymentSortDir = 'asc' | 'desc';

/** Query state for the deployment list, as submitted by `DeploymentToolbar`. */
export type DeploymentListQuery = {
  /** Account type of the destination account; empty means no filter. */
  destinationType: string;
  sort: DeploymentSortKey;
  dir: DeploymentSortDir;
};

export const DEFAULT_DEPLOYMENT_LIST_QUERY: DeploymentListQuery = {
  destinationType: '',
  sort: 'deployment_date',
  dir: 'desc',
};

const DEPLOYMENT_SORT_KEYS: readonly string[] = [
  'deployment_date',
  'created_at',
];

/**
 * Normalize the list query params into a `DeploymentListQuery`.
 *
 * Sort arrives as the toolbar select's composite `key:dir` value
 * (`sort=deployment_date:desc`). Unknown keys or directions fall back to
 * the defaults independently, so a forged or mistyped value cannot
 * break the list.
 */
export const parseDeploymentListQuery = (
  raw: Record<string, string | undefined>,
): DeploymentListQuery => {
  let sort: DeploymentSortKey = DEFAULT_DEPLOYMENT_LIST_QUERY.sort;
  let dir: DeploymentSortDir = DEFAULT_DEPLOYMENT_LIST_QUERY.dir;
  const [key, d] = (raw.sort ?? '').split(':');
  if (DEPLOYMENT_SORT_KEYS.includes(key)) sort = key as DeploymentSortKey;
  if (d === 'asc' || d === 'desc') dir = d;
  return { destinationType: raw.destinationType ?? '', sort, dir };
};

/** Epoch milliseconds for a `Date | string` field; unparseable values sort first. */
const timeOf = (value: Date | string): number => {
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const sortValue = (item: DeploymentWithAccounts, key: DeploymentSortKey) =>
  key === 'deployment_date'
    ? timeOf(item.deployment.deploymentDate)
    : timeOf(item.deployment.createdAt);

/** Account types a destination account can carry. */
// A distributor is the organizational root, not a deployment destination:
// outbound deployments go to dealers, direct stores, and hapistores.
// (Returns to a distributor belong to the pullout slices.)
const DESTINATION_TYPES = new Set(['dealer', 'direct-store', 'hapistore']);

/**
 * List deployments together with their resolved origin and destination
 * accounts, optionally filtered by the destination account's type and
 * sorted by deployment date (default, newest first) or created date.
 *
 * Deployments reference their accounts by `originId`/`destinationId`; each is
 * resolved from the flattened seed data. Deployments without a matching account
 * get `undefined`. The freezer units carried by a deployment are exposed as a
 * flat `freezers` array, taken from its `deploymentItems`.
 *
 * An unrecognised `destinationType` is treated as no filter, so a forged or
 * mistyped query value cannot empty the list.
 */
const toWithAccounts = (deployment: Deployment): DeploymentWithAccounts => ({
  deployment,
  origin: accountsById.get(deployment.originId),
  destination: accountsById.get(deployment.destinationId),
  freezers: deployment.deploymentItems.map((item) => item.freezer),
  receivedCount: deployment.deploymentItems.filter((item) => item.received)
    .length,
  items: deployment.deploymentItems,
});

export const getAllAsync = async (
  query: DeploymentListQuery = DEFAULT_DEPLOYMENT_LIST_QUERY,
): Promise<DeploymentWithAccounts[]> => {
  let all = deploymentStore.map(toWithAccounts);

  if (query.destinationType && DESTINATION_TYPES.has(query.destinationType)) {
    all = all.filter(
      (item) => item.destination?.type === query.destinationType,
    );
  }

  const sign = query.dir === 'asc' ? 1 : -1;
  return [...all].sort(
    (a, b) => sign * (sortValue(a, query.sort) - sortValue(b, query.sort)),
  );
};

/**
 * Look up a single deployment by id with its resolved origin and
 * destination accounts. `undefined` when no such deployment exists.
 */
export const getDeploymentByIdAsync = async (
  id: string,
): Promise<DeploymentWithAccounts | undefined> => {
  const deployment = deploymentStore.find((item) => item.id === id);
  return deployment ? toWithAccounts(deployment) : undefined;
};

export type DeploymentMutationResult =
  { ok: true } | { ok: false; error: string };

/**
 * Update a deployment's status. Unknown statuses and unknown deployment
 * ids are rejected without mutating the store.
 */
export const updateDeploymentStatusAsync = async (
  id: string,
  status: string,
): Promise<DeploymentMutationResult & { item?: DeploymentWithAccounts }> => {
  if (!VALID_DEPLOYMENT_STATUSES.has(status)) {
    return { ok: false, error: 'Unknown deployment status.' };
  }
  const deployment = deploymentStore.find((item) => item.id === id);
  if (!deployment) {
    return { ok: false, error: `Deployment not found: ${id}` };
  }
  deployment.status = status;
  return { ok: true, item: toWithAccounts(deployment) };
};

/**
 * Update a deployment's deployment date. Malformed or impossible
 * dates and unknown deployment ids are rejected without mutating the
 * store.
 */
export const updateDeploymentDateAsync = async (
  id: string,
  deploymentDate: string,
): Promise<DeploymentMutationResult & { item?: DeploymentWithAccounts }> => {
  const parsedDate = parseDeploymentDateInput(deploymentDate);
  if (!parsedDate) {
    return { ok: false, error: 'Invalid deployment date.' };
  }
  const deployment = deploymentStore.find((item) => item.id === id);
  if (!deployment) {
    return { ok: false, error: `Deployment not found: ${id}` };
  }
  deployment.deploymentDate = parsedDate;
  return { ok: true, item: toWithAccounts(deployment) };
};

/**
 * Commit staged edits to a deployment in one go: deployment date,
 * status, and the freezer list. The details page stages freezer
 * add/remove in the DOM and reads date/status from the form at
 * click time, mirroring the draft page's Submit. Freezers already
 * on the deployment keep their `id`/`received`/`receivedAt`;
 * newly listed freezers start not received. Rejects invalid
 * dates/statuses and unknown deployments/freezers without mutating
 * the store.
 */
export const updateDeploymentAsync = async (
  id: string,
  input: { deploymentDate?: string; status?: string; freezerIds: string[] },
): Promise<DeploymentMutationResult & { item?: DeploymentWithAccounts }> => {
  if (
    input.status !== undefined &&
    !VALID_DEPLOYMENT_STATUSES.has(input.status)
  ) {
    return { ok: false, error: 'Unknown deployment status.' };
  }
  let parsedDate: string | undefined;
  if (input.deploymentDate !== undefined) {
    const parsed = parseDeploymentDateInput(input.deploymentDate);
    if (!parsed) {
      return { ok: false, error: 'Invalid deployment date.' };
    }
    parsedDate = parsed;
  }
  const deployment = deploymentStore.find((item) => item.id === id);
  if (!deployment) {
    return { ok: false, error: `Deployment not found: ${id}` };
  }
  for (const freezerId of input.freezerIds) {
    if (!freezersById.get(freezerId)) {
      return { ok: false, error: `Freezer not found: ${freezerId}` };
    }
  }
  const wanted = [...new Set(input.freezerIds)];
  const kept = deployment.deploymentItems.filter((item) =>
    wanted.includes(item.freezer.id),
  );
  const keptIds = new Set(kept.map((item) => item.freezer.id));
  const added: DeploymentItem[] = [];
  for (const freezerId of wanted) {
    if (keptIds.has(freezerId)) continue;
    added.push({
      id: crypto.randomUUID(),
      freezer: freezersById.get(freezerId)!,
      received: false,
      receivedAt: null,
    });
  }
  if (parsedDate) deployment.deploymentDate = parsedDate;
  if (input.status !== undefined) deployment.status = input.status;
  deployment.deploymentItems = [...kept, ...added];
  return { ok: true, item: toWithAccounts(deployment) };
};

/**
 * Append a freezer to a deployment's items as a new, not-received item.
 * Rejects unknown deployments/freezers and freezers already on the
 * deployment (a physical unit cannot be listed twice).
 */
export const addFreezerToDeploymentAsync = async (
  deploymentId: string,
  freezerId: string,
): Promise<DeploymentMutationResult & { item?: DeploymentItem }> => {
  const deployment = deploymentStore.find((item) => item.id === deploymentId);
  if (!deployment) {
    return { ok: false, error: `Deployment not found: ${deploymentId}` };
  }
  const freezer = freezersById.get(freezerId);
  if (!freezer) {
    return { ok: false, error: `Freezer not found: ${freezerId}` };
  }
  if (
    deployment.deploymentItems.some((item) => item.freezer.id === freezerId)
  ) {
    return { ok: false, error: 'Freezer is already on this deployment.' };
  }
  const item: DeploymentItem = {
    id: crypto.randomUUID(),
    freezer,
    received: false,
    receivedAt: null,
  };
  deployment.deploymentItems.push(item);
  return { ok: true, item };
};

/** Remove a deployment item by its id. Rejects unknown deployments/items. */
export const removeFreezerFromDeploymentAsync = async (
  deploymentId: string,
  itemId: string,
): Promise<DeploymentMutationResult> => {
  const deployment = deploymentStore.find((item) => item.id === deploymentId);
  if (!deployment) {
    return { ok: false, error: `Deployment not found: ${deploymentId}` };
  }
  const index = deployment.deploymentItems.findIndex(
    (item) => item.id === itemId,
  );
  if (index === -1) {
    return { ok: false, error: `Deployment item not found: ${itemId}` };
  }
  deployment.deploymentItems.splice(index, 1);
  return { ok: true };
};

/**
 * Validate a `yyyy-mm-dd` date input value and normalize it to a
 * midnight-UTC ISO string (the seed's convention, so
 * `formatDeploymentDate` renders the same day). Returns null for
 * malformed or impossible calendar dates (e.g. 2026-02-30).
 */
export const parseDeploymentDateInput = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, year, month, day] = match;
  const date = new Date(`${value}T00:00:00.000Z`);
  if (isNaN(date.getTime())) return null;
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() + 1 !== Number(month) ||
    date.getUTCDate() !== Number(day)
  ) {
    return null;
  }
  return date.toISOString();
};

/**
 * Create a new deployment in the in-memory store (same working copy as the
 * details page writes). The origin must be an existing account, the
 * destination must be a valid deployment destination type, the status must
 * be known, and every freezer must exist, be listed once, and number at
 * least one. The destination address is copied from the account record.
 * The deployment date defaults to now when omitted.
 */
export const createDeploymentAsync = async ({
  originId,
  destinationId,
  status,
  freezerIds,
  deploymentDate,
}: {
  originId: string;
  destinationId: string;
  status: string;
  freezerIds: string[];
  deploymentDate?: string;
}): Promise<DeploymentMutationResult & { item?: DeploymentWithAccounts }> => {
  if (!VALID_DEPLOYMENT_STATUSES.has(status)) {
    return { ok: false, error: 'Unknown deployment status.' };
  }
  const parsedDate = parseDeploymentDateInput(deploymentDate);
  if (deploymentDate && !parsedDate) {
    return { ok: false, error: 'Invalid deployment date.' };
  }
  if (!accountsById.has(originId)) {
    return { ok: false, error: `Origin account not found: ${originId}` };
  }
  const destination = accountsById.get(destinationId);
  if (!destination || !DESTINATION_TYPES.has(destination.type)) {
    return {
      ok: false,
      error: `Invalid destination account: ${destinationId}`,
    };
  }
  if (freezerIds.length === 0) {
    return {
      ok: false,
      error: 'Add at least one freezer before creating the deployment.',
    };
  }
  if (new Set(freezerIds).size !== freezerIds.length) {
    return { ok: false, error: 'Duplicate freezers in the list.' };
  }
  const items: DeploymentItem[] = [];
  for (const freezerId of freezerIds) {
    const freezer = freezersById.get(freezerId);
    if (!freezer) {
      return { ok: false, error: `Freezer not found: ${freezerId}` };
    }
    items.push({
      id: crypto.randomUUID(),
      freezer,
      received: false,
      receivedAt: null,
    });
  }
  const now = new Date().toISOString();
  const deployment: Deployment = {
    id: crypto.randomUUID(),
    originId,
    deploymentType: 'deployment',
    status,
    destinationId,
    destinationAddressLine1: destination.addressLine1,
    destinationAddressLine2: destination.addressLine2,
    deploymentDate: parsedDate ?? now,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    deploymentItems: items,
  };
  deploymentStore.push(deployment);
  return { ok: true, item: toWithAccounts(deployment) };
};

/**
 * Valid account types that may act as a deployment destination. A deployment
 * ships from a distributor origin to a dealer or direct-store destination.
 */
const DESTINATION_ACCOUNT_TYPES = new Set(['dealer', 'direct-store']);

/**
 * Look up a single account by id from the flattened seed data.
 *
 * Only accounts that are valid deployment destinations (dealer / direct-store)
 * are returned; any other id or type yields `undefined`.
 */
export const getAccountById = async (
  id: string,
): Promise<Account | undefined> => {
  const account = accountsById.get(id);
  if (!account || !DESTINATION_ACCOUNT_TYPES.has(account.type)) {
    return undefined;
  }

  return account;
};

/**
 * Look up a single freezer by id from the flattened seed data.
 *
 * Freezers live under `freezerSeed.freezers`; any id that has no matching unit
 * yields `undefined`.
 */
export const getFreezerById = async (
  id: string,
): Promise<Freezer | undefined> => {
  return freezersById.get(id);
};
