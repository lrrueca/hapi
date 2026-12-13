/**
 * Bad order status configuration. Key = stored DB value (and UI select
 * value), value = label shown in the UI. Mirrors the `BadOrder['status']`
 * union in `src/global.d.ts`.
 */

export const badOrderStatusOptions = [
    {
        reported: 'Reported',
        processing: 'Processing',
        pending: 'Pending',
        rejected: 'Rejected',
        cancelled: 'Cancelled',
        approved: 'Approved',
    },
];

/** daisyUI badge classes used to render each bad order status. */
export const badOrderStatusBadgeClasses: Record<string, string> = {
    reported: 'badge-info',
    processing: 'badge-secondary',
    pending: 'badge-warning',
    rejected: 'badge-error',
    approved: 'badge-success',
    cancelled: 'badge-ghost',
};
