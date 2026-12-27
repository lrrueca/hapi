import type { FC } from 'hono/jsx';

import type { UserListQuery } from '../users.handler';

/**
 * Pagination controls for the distributor users list.
 *
 * Renders nothing when the result fits on a single page
 * (`totalPages <= 1`). Previous / next links preserve the active
 * search (`q`) and sort, and refresh the `#user-list-wrap` fragment
 * via HTMX so the cards and the controls update together.
 */
export const Pagination: FC<{
  page: number;
  totalPages: number;
  query: UserListQuery;
}> = ({ page, totalPages, query }) => {
  if (totalPages <= 1) {
    return null;
  }

  const pageHref = (target: number) => {
    const params = new URLSearchParams();
    if (query.q) params.set('q', query.q);
    params.set('sort', `${query.sort}:${query.dir}`);
    params.set('page', String(target));
    return `/distributor/users?${params.toString()}`;
  };

  // `hx-*` props are assembled as plain records and spread.
  const pageLinkProps = (target: number): Record<string, string> => ({
    href: pageHref(target),
    'hx-get': pageHref(target),
    'hx-target': '#user-list-wrap',
    'hx-swap': 'outerHTML',
    'hx-push-url': 'true',
  });

  return (
    <div class="flex justify-center place-self-center">
      <div class="join">
        {page > 1 ? (
          <a {...pageLinkProps(page - 1)} class="join-item btn">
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
        {page < totalPages ? (
          <a {...pageLinkProps(page + 1)} class="join-item btn">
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
