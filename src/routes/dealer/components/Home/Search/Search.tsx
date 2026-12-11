import type { FC } from 'hono/jsx';
import { Icon } from '@components/Icon';
import Drawer from './Drawer';

const SearchBar: FC = () => {
    return (
        <div class="flex w-full items-center justify-end gap-3" x-data>
            {/* search */}
            <div class="flex w-full items-center gap-2 rounded border border-zinc-300 bg-white pr-0 pl-4 sm:max-w-80">
                <input
                    type="text"
                    placeholder="Search products..."
                    class="w-full border-none bg-transparent focus:ring-0 focus:outline-none"
                    x-model="$store.catalog.searchParams.query"
                />
                <button
                    type="button"
                    class="btn btn-link font-normal no-underline"
                >
                    <Icon
                        icon="lucide:search"
                        width={18}
                        height={18}
                        color="currentColor"
                    />
                </button>
            </div>
            {/* search filters and parameters */}
            <Drawer />
        </div>
    );
};

export default SearchBar;
