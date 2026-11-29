import seed from "@lib/seed/index.flat.json" with {type: "json"};


const users = seed.users as unknown as User[];
const accounts = seed.accounts as unknown as Account;

// TODO: retrieve all the users and its associated account
export const getAllAsync = async (): Promise<User[]> => {
  const data = users;
  return data;
};
