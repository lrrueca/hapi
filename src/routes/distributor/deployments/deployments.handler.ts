import seed from "@lib/seed/index.flat.json" with { type: "json" };
import deployments from "@lib/seed/deployments.json" with { type: "json" };

export type DeploymentWithAccounts = {
  deployment: Deployment;
  origin: Account | undefined;
  destination: Account | undefined;
  freezers: Freezer[];
};

const seedAccounts = seed.accounts as unknown as Account[];
const accountsById = new Map(seedAccounts.map((account) => [account.id, account]));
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
  }));
