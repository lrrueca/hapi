import seed from '@lib/seed/index.flat.json' with { type: 'json' };
import freezerSeed from '@lib/seed/freezer.flat.json' with { type: 'json' };

export type FreezerDataProps = {
    freezer: Freezer;
    account: Account;
    deployment: {
        date: string;
    };
};

// SAFETY: JSON seed data shape matches Freezer type (validated by seed scripts)
const seedFreezers = freezerSeed.freezers as unknown as Freezer[];
// SAFETY: JSON seed data shape matches Account type (validated by seed scripts)
const accounts = seed.accounts as unknown as Account[];
const accountsById = new Map(accounts.map((a) => [a.id, a]));

/**
 * List every freezer together with its associated account and deployment.
 *
 * Freezers are linked to their account (distributor) by `distributorId`; the
 * account is resolved from the flattened seed data. The deployment date is
 * derived from the freezer's `createdAt`. Freezers without a matching account
 * are dropped.
 */
export const getAllAsync = async (): Promise<FreezerDataProps[]> => {
    return seedFreezers
        .map((freezer) => {
            const account = accountsById.get(freezer.distributorId);
            if (!account) return null;
            return {
                freezer,
                account,
                deployment: { date: String(freezer.createdAt) },
            } satisfies FreezerDataProps;
        })
        .filter((entry): entry is FreezerDataProps => entry !== null);
};
