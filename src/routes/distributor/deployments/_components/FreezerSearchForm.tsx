import type { FC } from 'hono/jsx';

/**
 * The Clear/Search button row of `FreezerSearchForm`. Exported so
 * routes can hide it (empty `hidden` variant) while a search result
 * or error is showing in `#add-freezer`, and restore it on Close /
 * successful Add via out-of-band swaps — otherwise result Add/Close
 * and form Clear/Search stack as four buttons in one card.
 */
export const FreezerSearchActions: FC<{ oob?: boolean; hidden?: boolean }> = ({
  oob,
  hidden,
}) => (
  <div
    id="freezer-search-actions"
    {...(oob ? { 'hx-swap-oob': 'outerHTML' } : {})}
    class={hidden ? 'hidden' : 'mt-2 flex flex-row items-center gap-4'}
  >
    {hidden ? null : (
      <>
        <button type="reset" class="btn btn-outline min-w-0 flex-1">
          Clear
        </button>
        <button type="submit" class="btn btn-neutral min-w-0 flex-1">
          Search
        </button>
      </>
    )}
  </div>
);

/**
 * Freezer search form shared by the details and destination-account
 * pages. Submits via `hx-get` into `#add-freezer`; the result
 * fragment (`FreezerSearchResult`) renders the Add/Close controls.
 */
export const FreezerSearchForm: FC<{
  searchUrl: string;
  hint?: string;
}> = ({ searchUrl, hint }) => (
  <>
    <form
      action={searchUrl}
      method="get"
      hx-get={searchUrl}
      hx-target="#add-freezer"
      hx-swap="outerHTML"
    >
      <fieldset class="fieldset bg-base-200 border-base-300 rounded-box w-full border p-4">
        <legend class="fieldset-legend">Search Freezer</legend>
        <div class="w-full">
          <label for="search-freezer">Freezer ID</label>
          <input
            id="search-freezer"
            name="id"
            type="search"
            class="input w-full"
            placeholder="Enter freezer id"
            required
          />
        </div>
        <div id="add-freezer" class="mt-2">
          <p class="text-xs text-gray-400">
            {hint ?? 'Search by freezer id to add it to this deployment.'}
          </p>
        </div>
        <FreezerSearchActions />
      </fieldset>
    </form>
  </>
);
