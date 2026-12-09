import type { FC } from 'hono/jsx';
import { Icon } from '@components/Icon';
import Filters from './Filters';

const Drawer: FC = () => {
    return (
        <div class="drawer mr-2 w-auto md:mr-0">
            <input id="search-filters" type="checkbox" class="drawer-toggle" />
            <div class="drawer-content">
                <label for="search-filters" class="btn drawer-button">
                    <Icon
                        icon="lucide:filter"
                        width={18}
                        height={18}
                        color="currentColor"
                    />
                </label>
            </div>
            <div class="drawer-side">
                <label
                    for="search-filters"
                    aria-label="close sidebar"
                    class="drawer-overlay"
                ></label>
                <Filters
                    brands={['Brand A', 'Brand B', 'Brand C', 'Brand D']}
                    weights={['Weight A', 'Weight B', 'Weight C', 'Weight D']}
                    packaging={['Packaging A', 'Packaging B']}
                />
            </div>
        </div>
    );
};

export default Drawer;
