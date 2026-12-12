import seed from '@lib/seed/index.flat.json' with { type: 'json' };
import pullouts from '@lib/seed/pullouts.json' with { type: 'json' };

export type SubjectForPulloutWithAccounts = {
    pullout: SubjectForPullout;
    origin: Account | undefined;
    destination: Account | undefined;
    freezers: Freezer[];
};

const seedAccounts = seed.accounts as unknown as Account[];
const accountsById = new Map(
    seedAccounts.map((account) => [account.id, account]),
);
const seedFreezers = seed.freezers as unknown as Freezer[];
const freezersById = new Map(
    seedFreezers.map((freezer) => [freezer.id, freezer]),
);
const seedSubjectForPullouts = pullouts as unknown as SubjectForPullout[];

/**
 * List every pullout together with its resolved origin and destination
 * accounts.
 *
 * SubjectForPullouts reference their accounts by `originId`/`destinationId`; each is
 * resolved from the flattened seed data. SubjectForPullouts without a matching account
 * get `undefined`. The freezer units carried by a pullout are exposed as a
 * flat `freezers` array, taken from its `pulloutItems`.
 */
export const getAllAsync = async (): Promise<SubjectForPulloutWithAccounts[]> =>
    seedSubjectForPullouts.map((pullout) => ({
        pullout,
        origin: accountsById.get(pullout.originId),
        destination: accountsById.get(pullout.destinationId),
        freezers: pullout.pulloutItems.map((item) => item.freezer),
    }));

/**
 * Valid account types that may act as a pullout destination. A pullout
 * ships from a distributor origin to a dealer or direct-store destination.
 */
const DESTINATION_ACCOUNT_TYPES = new Set(['dealer', 'direct-store']);

/**
 * Look up a single account by id from the flattened seed data.
 *
 * Only accounts that are valid pullout destinations (dealer / direct-store)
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
 * Freezers live under `seed.freezers`; any id that has no matching unit
 * yields `undefined`.
 */
export const getFreezerById = async (
    id: string,
): Promise<Freezer | undefined> => {
    return freezersById.get(id);
};
