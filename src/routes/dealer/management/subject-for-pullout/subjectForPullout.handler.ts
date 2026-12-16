import seed from '@lib/seed/index.flat.json' with { type: 'json' };
import freezerSeed from '@lib/seed/freezer.flat.json' with { type: 'json' };
import deployments from '@lib/seed/deployments.json' with { type: 'json' };

export type SubjectForPulloutWithAccounts = {
    pullout: Deployment;
    origin: Account | undefined;
    destination: Account | undefined;
    freezers: Freezer[];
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
 * List every subject-for-pullout together with its resolved origin and
 * destination accounts.
 *
 * Subject-for-pullouts are deployments whose `deploymentType` is
 * `subject-for-pullout` — freezers flagged in advance so they are queued for
 * pullout. They reference their accounts by `originId`/`destinationId`; each
 * is resolved from the flattened seed data. Subject-for-pullouts without a
 * matching account get `undefined`. The freezer units carried by a
 * subject-for-pullout are exposed as a flat `freezers` array, taken from its
 * `deploymentItems`.
 */
export const getAllAsync = async (): Promise<SubjectForPulloutWithAccounts[]> =>
    seedDeployments
        .filter(
            (deployment) => deployment.deploymentType === 'subject-for-pullout',
        )
        .map((deployment) => ({
            pullout: deployment,
            origin: accountsById.get(deployment.originId),
            destination: accountsById.get(deployment.destinationId),
            freezers: deployment.deploymentItems.map((item) => item.freezer),
        }));

/**
 * Valid account types that may act as a subject-for-pullout destination. A
 * subject-for-pullout ships from a child account origin (dealer /
 * direct-store / hapistore) to a distributor destination.
 */
const DESTINATION_ACCOUNT_TYPES = new Set(['distributor']);

/**
 * Look up a single account by id from the flattened seed data.
 *
 * Only accounts that are valid subject-for-pullout destinations
 * (distributor) are returned; any other id or type yields `undefined`.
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
