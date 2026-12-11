/**
 * Order status configuration shared by the distributor order management
 * pages. Mirrors the `Order['orderStatus']` union in `src/global.d.ts`.
 */

export const orderStatusOptions = [
    {
        processing: 'Processing',
        pending: 'Pending',
        cancelled: 'Cancelled',
        'for-delivery': 'For Delivery',
        'in-transit': 'In-Transit',
        delivered: 'Delivered',
        'to-receive': 'To Receive',
        received: 'Received',
    },
];

/** daisyUI badge classes used to render each order status. */
export const orderStatusBadgeClasses: Record<string, string> = {
    processing: 'badge-info',
    pending: 'badge-warning',
    cancelled: 'badge-error',
    'for-delivery': 'badge-primary',
    'in-transit': 'badge-secondary',
    delivered: 'badge-success',
    'to-receive': 'badge-accent',
    received: 'badge-success badge-outline',
};
