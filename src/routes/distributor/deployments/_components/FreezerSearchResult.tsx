import type { FC } from 'hono/jsx';
import _ from 'lodash';

/**
 * Search result fragment swapped into `#add-freezer` by
 * `FreezerSearchForm`. Shared by the details page (Add posts to the
 * details-scoped endpoint) and the destination-account page (Add
 * posts to the draft endpoint) — only `addUrl` / `listTarget` differ.
 */
export const FreezerSearchResult: FC<{
  freezer: Freezer;
  addUrl: string;
  listTarget: string;
  swap?: string;
  include?: string;
}> = ({ freezer, addUrl, listTarget, swap = 'beforeend', include }) => (
  <div id="add-freezer" class="mt-4">
    <div class="*:leading-6 md:*:leading-8">
      <div class="text-xs text-gray-400 md:text-sm">Id: {freezer.id}</div>
      <div class="text-sm font-semibold text-gray-500">
        {`${freezer.capacity}${freezer.unit} ${_.startCase(freezer.brand)} - ${_.startCase(freezer.model)}`}
      </div>
      <div class="text-xs text-gray-400 md:text-sm">{freezer.barcode}</div>
    </div>
    <div class="my-4 mb-0 flex flex-row items-center gap-2">
      <button
        type="button"
        hx-delete="/distributor/deployments/freezer/close"
        hx-target="#add-freezer"
        hx-swap="outerHTML"
        class="btn btn-compact btn-outline flex-1"
      >
        Close
      </button>
      <button
        type="button"
        hx-post={addUrl}
        hx-vals={JSON.stringify({ id: freezer.id })}
        hx-target={listTarget}
        hx-swap={swap}
        {...(include ? { 'hx-include': include } : {})}
        class="btn btn-compact btn-neutral flex-1"
      >
        Add
      </button>
    </div>
  </div>
);
