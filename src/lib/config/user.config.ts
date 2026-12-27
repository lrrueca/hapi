export const userRole = [
  { 'distributor-admin': 'Distributor Admin' },
  { 'distributor-user': 'Distributor User' },
  { 'dealer-admin': 'Dealer Admin' },
  { 'dealer-user': 'Dealer User' },
  { 'hapistore-admin': 'Hapistore Admin' },
  { 'hapistore-user': 'Hapistore User' },
  { 'direct-store-admin': 'Direct Store Admin' },
  { 'direct-store-user': 'Direct Store User' },
];

/**
 * Role options for a user of an account of `accountType`: only the
 * tier's own roles (`dealer-*` for a dealer, etc.), as `[value, label]`.
 *
 * Shared by both the account manage page's Add-User drawer and the
 * distributor users page's Add-User drawer (Q2: one definition, next to
 * `userRole`, instead of a slice-private copy).
 */
export const rolesForAccountType = (accountType: string) => {
  const tier = accountType === 'direct-store' ? 'direct-store' : accountType;
  return userRole
    .flatMap((entry) => Object.entries(entry))
    .filter(([value]) => value.startsWith(`${tier}-`));
};
