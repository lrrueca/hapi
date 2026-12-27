import type { FC } from 'hono/jsx';

import { Icon } from '@components/Icon';

/**
 * Fixed "back to top" button for long, card-heavy pages.
 *
 * Feature-agnostic: drop `<BackToTop />` into any page render and the
 * behavior comes from `public/back-to-top.js` (loaded globally in the
 * renderer). The button starts hidden; the script fades it in once the
 * user has scrolled past `threshold` viewport heights (1.5 by default)
 * and fades it out again near the top.
 *
 * Render it outside any HTMX swap target: a full-page load registers
 * the script's scroll listener once, and swaps must never replace the
 * button itself.
 */
export const BackToTop: FC<{ threshold?: number }> = ({ threshold = 1.5 }) => (
  <button
    id="back-to-top"
    type="button"
    aria-label="Back to top"
    data-threshold={threshold}
    data-tip="Back to Top"
    class="btn btn-circle btn-neutral pointer-events-none fixed right-4 bottom-4 z-40 h-11 w-11 scale-90 opacity-0 transition-all duration-200 ease-out tooltip tooltip-top tooltip-end"
  >
    <Icon icon="ph:arrow-up" />
  </button>
);
