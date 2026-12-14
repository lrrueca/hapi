import type { FC } from 'hono/jsx';

/**
 * Pagination controls for the account list.
 *
 * Renders previous / next links plus the current page indicator. The query
 * string (filters + sort) is preserved so navigating pages keeps the applied
 * state. Links are plain anchors — page changes are full navigations, which
 * keeps the toolbar / list / pagination consistent.
 */
export const Pagination: FC<{
    page: number;
    totalPages: number;
    query: string;
}> = ({ page, totalPages, query }) => {
    if (totalPages <= 1) {
        return null;
    }

    const prevPage = page > 1 ? page - 1 : null;
    const nextPage = page < totalPages ? page + 1 : null;

    const pageHref = (target: number) => {
        const params = new URLSearchParams(query.replace(/^\?/, ''));
        params.set('page', String(target));
        return `/distributor/accounts?${params.toString()}`;
    };

    return (
        <div class="flex justify-center place-self-center">
            <div class="join">
                {prevPage ? (
                    <a href={pageHref(prevPage)} class="join-item btn">
                        «
                    </a>
                ) : (
                    <button class="join-item btn" disabled>
                        «
                    </button>
                )}
                <button class="join-item btn" disabled>
                    Page {page} of {totalPages}
                </button>
                {nextPage ? (
                    <a href={pageHref(nextPage)} class="join-item btn">
                        »
                    </a>
                ) : (
                    <button class="join-item btn" disabled>
                        »
                    </button>
                )}
            </div>
        </div>
    );
};
