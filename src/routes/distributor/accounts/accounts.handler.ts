import mockAccounts from "@lib/seed/accounts.json" with { type: "json" };
import mockUsers from "@lib/seed/users.json" with { type: "json" };
import mockFreezers from "@lib/seed/freezers.json" with { type: "json" };

export const getAllAsync = async (): Promise<Account[]> => {
  return mockAccounts;
};

export const getAccountData = async (id: string): Promise<{
  account: Account;
  users: User[];
  freezers: Freezer[];
}> => {
  const account = mockAccounts.find((a) => a.id === id);

  if (!account) {
    throw new Error(`Account not found: ${id}`);
  }

  const users = mockUsers.slice(0, 3);
  const freezers = mockFreezers;

  return {
    account,
    users,
    freezers,
  };
};
