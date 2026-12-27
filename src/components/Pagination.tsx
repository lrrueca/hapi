import type { FC } from 'hono/jsx';
import { Icon } from './Icon';

/**
 * Shared pagination controls.
 *
 * Renders nothing when the result fits on a single page
 * (`total <= pageSize`), so a list of 12 or fewer items shows no
 * controls at all. Callers pass `PAGE_SIZE` from
 * `@lib/config/pagination.config` as `pageSize` and build each
 * page's URL with `hrefFor`, preserving their own filters and sort.
 * When `target` is set, links refresh that fragment via HTMX;
 * otherwise they are plain anchors (full navigation).
 */
export const Pagination: FC<{
  page: number;
  total: number;
  pageSize: number;
  hrefFor: (page: number) => string;
  target?: string;
}> = ({ page, total, pageSize, hrefFor, target }) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) {
    return null;
  }

  const pageLinkProps = (pageNumber: number): Record<string, string> => {
    const href = hrefFor(pageNumber);
    if (!target) return { href };
    return {
      href,
      'hx-get': href,
      'hx-target': target,
      'hx-swap': 'outerHTML',
      'hx-push-url': 'true',
    };
  };

  return (
    <div class="flex justify-center place-self-center">
      <div class="join">
        {page > 1 ? (
          <a {...pageLinkProps(page - 1)} class="join-item btn">
            <Icon icon="ph:caret-left" />
          </a>
        ) : (
          <button class="join-item btn" disabled>
            <Icon icon="ph:caret-left" />
          </button>
        )}
        <button class="join-item btn select-none">
          Page {page} of {totalPages}
        </button>
        {page < totalPages ? (
          <a {...pageLinkProps(page + 1)} class="join-item btn">
            <Icon icon="ph:caret-right" />
          </a>
        ) : (
          <button class="join-item btn" disabled>
            <Icon icon="ph:caret-right" />
          </button>
        )}
      </div>
    </div>
  );
};
