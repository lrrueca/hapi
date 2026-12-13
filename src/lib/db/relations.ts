import { relations } from 'drizzle-orm';
import {
    account,
    user,
    freezer,
    freezerVariation,
    deployment,
    deploymentItem,
    notification,
    cabcon,
    cabconItem,
    product,
    productVariation,
} from './schema';

export const accountRelation = relations(account, ({ one, many }) => ({
    users: many(user),
    freezers: many(freezer),

    // The "Many" side: Downward tree lookup
    // If this is a Distributor, 'children' returns its Dealers.
    // If this is a Dealer, 'children' returns its Franchisees.
    childAccounts: many(account, { relationName: 'account_heirarchy' }),

    // The "One" side: Upward tree lookup
    // If this is a Franchisee, 'parent' returns its Dealer.
    // If this is a Dealer, 'parent' returns its Distributor.
    parentAccount: one(account, {
        fields: [account.parentId],
        references: [account.id],
        relationName: 'account_heirarchy',
    }),
}));

export const freezerRelations = relations(freezer, ({ one, many }) => ({
    distributor: one(account, {
        fields: [freezer.distributorId],
        references: [account.id],
        relationName: 'freezer_distributor',
    }),
    variation: one(freezerVariation, {
        fields: [freezer.variationId],
        references: [freezerVariation.id],
        relationName: 'freezer_variation',
    }),
    deploymentItems: many(deploymentItem, {
        relationName: 'deployment_item_freezer',
    }),
    cabconItems: many(cabconItem, {
        relationName: 'cabcon_item_freezer',
    }),
}));

export const freezerVariationRelations = relations(
    freezerVariation,
    ({ many }) => ({
        freezers: many(freezer, {
            relationName: 'freezer_variation',
        }),
    }),
);

export const deploymentRelations = relations(deployment, ({ one, many }) => ({
    origin: one(account, {
        fields: [deployment.originId],
        references: [account.id],
        relationName: 'deployment_origin',
    }),
    destination: one(account, {
        fields: [deployment.destinationId],
        references: [account.id],
        relationName: 'deployment_destination',
    }),
    deploymentItems: many(deploymentItem, {
        relationName: 'deployment_item',
    }),
}));

export const deploymentItemRelations = relations(deploymentItem, ({ one }) => ({
    deployment: one(deployment, {
        fields: [deploymentItem.deploymentId],
        references: [deployment.id],
        relationName: 'deployment_item',
    }),
    designation: one(account, {
        fields: [deploymentItem.designationId],
        references: [account.id],
        relationName: 'deployment_item_designation',
    }),
    freezer: one(freezer, {
        fields: [deploymentItem.freezerId],
        references: [freezer.id],
        relationName: 'deployment_item_freezer',
    }),
}));

export const notificationRelations = relations(notification, ({ one }) => ({
    sender: one(account, {
        fields: [notification.senderId],
        references: [account.id],
        relationName: 'notification_sender',
    }),
    receiver: one(account, {
        fields: [notification.receiverId],
        references: [account.id],
        relationName: 'notification_receiver',
    }),
}));

export const cabconRelations = relations(cabcon, ({ one, many }) => ({
    author: one(account, {
        fields: [cabcon.authorId],
        references: [account.id],
        relationName: 'cabcon_author',
    }),
    cabconItems: many(cabconItem, {
        relationName: 'cabcon_item',
    }),
}));

export const productRelations = relations(product, ({ many }) => ({
    variations: many(productVariation, {
        relationName: 'product_variation',
    }),
}));

export const productVariationRelations = relations(
    productVariation,
    ({ one }) => ({
        product: one(product, {
            fields: [productVariation.productId],
            references: [product.id],
            relationName: 'product_variation',
        }),
    }),
);

export const cabconItemRelations = relations(cabconItem, ({ one }) => ({
    cabcon: one(cabcon, {
        fields: [cabconItem.cabconId],
        references: [cabcon.id],
        relationName: 'cabcon_item',
    }),
    account: one(account, {
        fields: [cabconItem.accountId],
        references: [account.id],
        relationName: 'cabcon_item_account',
    }),
    freezer: one(freezer, {
        fields: [cabconItem.freezerId],
        references: [freezer.id],
        relationName: 'cabcon_item_freezer',
    }),
}));
