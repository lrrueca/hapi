import seed from '@lib/seed/index.flat.json' with { type: 'json' };

export type UserWithAccount = { user: User; account: Account | undefined };

const seedUsers = seed.users as unknown as (User & { accountId: string })[];
const accounts = seed.accounts as unknown as Account[];
const accountsById = new Map(accounts.map((a) => [a.id, a]));

/**
 * List every user together with its associated account.
 *
 * Users are linked to their account by `accountId`; the account is resolved
 * from the flattened seed data. Users without a matching account get `undefined`.
 */
export const getAllAsync = async (): Promise<UserWithAccount[]> => {
    return seedUsers.map((user) => ({
        user,
        account: accountsById.get(user.accountId),
    }));
};
