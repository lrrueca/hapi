import type { FC } from 'hono/jsx';
import { Icon } from '@/components/Icon';

type Props = {
    brands: string[];
    packaging: string[];
};

const renderOptions = (name: string, options: string[]) => (
    <fieldset class="fieldset gap-2">
        <legend class="fieldset-legend mb-2 text-sm font-normal text-gray-400">
            {name}
        </legend>

        <div class="space-y-3">
            {options.map((option) => (
                <label class="group flex cursor-pointer items-center gap-3">
                    <input
                        type="checkbox"
                        name={name.toLowerCase()}
                        value={option}
                        class="checkbox checkbox-sm checkbox-primary rounded-md"
                    />
                    <span class="text-base-content/80 group-hover:text-base-content text-sm">
                        {option}
                    </span>
                </label>
            ))}
        </div>
    </fieldset>
);

const Filters: FC<Props> = ({ brands, packaging }) => {
    return (
        <div class="bg-base-100 flex h-full w-80 flex-col" x-data>
            {/* Header */}
            <div class="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
                <div>
                    <div class="font-semibold">Filters</div>
                    <div class="text-base-content/50 mt-0.5 text-xs">
                        Refine your search results
                    </div>
                </div>

                <label
                    class="btn btn-sm btn-ghost btn-square"
                    aria-label="Close filters"
                    for="search-filters"
                >
                    ✕
                </label>
            </div>

            {/* Filter Content */}
            <div class="flex-1 space-y-6 overflow-y-auto p-5">
                {/* Search */}
                <div class="form-control">
                    <label class="label">
                        <span class="label-text mb-2">Search</span>
                    </label>

                    <label class="input input-bordered flex items-center gap-2 rounded">
                        <Icon
                            icon="lucide:search"
                            width={18}
                            height={18}
                            color="currentColor"
                        />
                        <input
                            type="search"
                            name="query"
                            class="grow"
                            placeholder="Search products..."
                            x-model="$store.productSearch.query"
                        />
                    </label>
                </div>

                <div class="divider my-0 border-t-0" />

                {/* Brands */}
                {renderOptions('Brands', brands)}

                <div class="divider my-0 border-t-0" />

                {/* Packaging */}
                {renderOptions('Packaging', packaging)}
            </div>

            {/* Footer */}
            <div class="border-base-200 bg-base-100 border-t p-4">
                <div class="flex gap-3">
                    <button type="reset" class="btn flex-1 rounded">
                        Clear All
                    </button>

                    <button
                        type="button"
                        class="btn flex-1 rounded"
                        hx-post="/dealer/api/search-products"
                        hx-trigger="click"
                        hx-swap="innerHTML"
                        hx-target="#product-catalog"
                        hx-vals="js:{...Alpine.store('productSearch').getSearchParams()}"
                    >
                        Apply Filters
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Filters;
