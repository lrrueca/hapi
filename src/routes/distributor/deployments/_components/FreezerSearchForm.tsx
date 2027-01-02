import type { FC } from 'hono/jsx';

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
      class="flex flex-col gap-4"
    >
      <label for="search-freezer" class="label border-none text-gray-500">
        Search Freezer
      </label>
      <input
        id="search-freezer"
        name="id"
        type="search"
        class="input w-full"
        placeholder="Enter freezer id"
        required
      />
      <div class="flex flex-row gap-2">
        <button
          type="reset"
          class="btn btn-outline btn-compact flex-1 border-gray-500 text-gray-500"
        >
          Clear
        </button>
        <button type="submit" class="btn btn-neutral btn-compact flex-1">
          Search
        </button>
      </div>
    </form>
    <div id="add-freezer" class="mt-4">
      <p class="text-xs text-gray-400">
        {hint ?? 'Search by freezer id to add it to this deployment.'}
      </p>
    </div>
  </>
);
