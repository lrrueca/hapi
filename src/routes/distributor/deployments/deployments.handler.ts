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

/**
 * List every deployment together with its resolved origin and destination
 * accounts.
 *
 * Deployments reference their accounts by `originId`/`destinationId`; each is
 * resolved from the flattened seed data. Deployments without a matching account
 * get `undefined`. The freezer units carried by a deployment are exposed as a
 * flat `freezers` array, taken from its `deploymentItems`.
 */
export const getAllAsync = async (): Promise<DeploymentWithAccounts[]> =>
    seedDeployments.map((deployment) => ({
        deployment,
        origin: accountsById.get(deployment.originId),
        destination: accountsById.get(deployment.destinationId),
        freezers: deployment.deploymentItems.map((item) => item.freezer),
        receivedCount: deployment.deploymentItems.filter(
            (item) => item.received,
        ).length,
        items: deployment.deploymentItems,
    }));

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
