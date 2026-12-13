/**
 * Deployment status configuration. Key = stored DB value (and UI select
 * value), value = label shown in the UI. Mirrors the `Order['orderStatus']`
 * union in `src/global.d.ts` — the same vocabulary is reused by orders.
 */
export const deploymentStatus = [
    {
        processing: 'Processing',
        pending: 'Pending',
        cancelled: 'Cancelled',
        'for-delivery': 'For Delivery',
        'in-transit': 'In-Transit',
        delivered: 'Delivered',
        'to-receive': 'To Receive',
        received: 'Received',
        'short-delivered': 'Short Delivered',
    },
];

/**
 * Deployment type configuration. Key = stored DB value (and UI select
 * value), value = label shown in the UI.
 *
 * - `deployment`: outbound asset shipment — distributor → dealer /
 *   direct-store, dealer → hapistore.
 * - `pullout`: asset return — a child account returns its freezers to the
 *   distributor (business ended, compliance issues, etc.).
 * - `subject-for-pullout`: asset flagged for return — marked in advance so
 *   it is queued for pullout.
 */
export const deploymentType = [
    { deployment: 'Deployment' },
    { pullout: 'Pullout' },
    { 'subject-for-pullout': 'Subject for Pullout' },
];
