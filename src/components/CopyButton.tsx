import { Icon } from '@components/Icon';
import type { FC } from 'hono/jsx';

/**
 * Copy-to-clipboard button shown next to an "Id: …" label. The click
 * behavior lives in `public/copy.js` (loaded by `renderer.tsx`); the
 * value travels via `data-copy` so it never needs escaping into a JS
 * string literal. Shared across tiers — any list/detail panel can
 * drop it in to copy an id.
 */
export const CopyButton: FC<{ value: string }> = ({ value }) => (
  <button
    type="button"
    data-copy={value}
    hx-on:click="copyToClipboard(event.currentTarget)"
    class="tooltip tooltip-top tooltip-start ml-2 cursor-pointer"
    data-tip="Copy"
    aria-label="Copy to clipboard"
  >
    <Icon icon="ph:copy-simple" width="16" />
  </button>
);
