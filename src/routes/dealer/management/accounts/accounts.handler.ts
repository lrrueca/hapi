import seed from '@lib/seed/index.flat.json' with { type: 'json' };
import freezerSeed from '@lib/seed/freezer.flat.json' with { type: 'json' };

type AccountDetail = { account: Account; users: User[]; freezers: Freezer[] };

// SAFETY: JSON seed data shape matches Account type (validated by seed scripts)
const accounts = seed.accounts as unknown as Account[];
// SAFETY: JSON seed data shape matches User type with accountId (validated by seed scripts)
const seedUsers = seed.users as unknown as (User & { accountId: string })[];
// SAFETY: JSON seed data shape matches Freezer type (validated by seed scripts)
const freezers = freezerSeed.freezers as unknown as Freezer[];

/**
 * List all hapistore accounts under the dealer hierarchy.
 * Sourced from the flattened seed data.
 */
export const getAllAsync = async (): Promise<Account[]> => {
    return accounts.filter((f) => f.type === 'hapistore');
};

/**
 * Fetch a single account together with the users and freezers that belong to it.
 *
 * Users are linked by `accountId`. Freezers are owned by the distributor, so for
 * sub-tiers (dealer / hapistore / direct-store) we resolve the owning distributor
 * via the account's `distributorId`; a distributor owns its own freezers.
 */
export const getAccountData = async (id: string): Promise<AccountDetail> => {
    const account = accounts.find((a) => a.id === id);
    if (!account) throw new Error(`Account not found: ${id}`);

    const accountUsers = seedUsers.filter((u) => u.accountId === id);

    const ownerId =
        account.type === 'distributor' ? account.id : account.distributorId;
    const accountFreezers = freezers.filter((f) => f.distributorId === ownerId);

    return { account, users: accountUsers, freezers: accountFreezers };
};
