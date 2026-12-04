import type { FC } from 'hono/jsx';
import { Icon } from '@components/Icon';

const SearchBar: FC = () => {
    return (
        <div class="flex w-full items-center justify-end gap-3">
            {/* search */}
            <div class="flex w-full items-center gap-2 rounded border border-zinc-300 bg-white pr-0 pl-4 sm:max-w-80">
                <input
                    type="text"
                    placeholder="Search products..."
                    class="w-full border-none bg-transparent focus:ring-0 focus:outline-none"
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
            {/* filter */}
            <button type="button" class="btn font-normal">
                <Icon
                    icon="lucide:filter"
                    width={18}
                    height={18}
                    color="currentColor"
                />
            </button>
        </div>
    );
};

export default SearchBar;
