import type { FC } from 'hono/jsx';
import { Icon } from '@components/Icon';

const buttonStyle =
    'btn btn-link no-underline flex flex-col items-center justify-center gap-1 text-sm text-gray-500 font-normal h-full mt-1.5';

const Dock: FC = () => {
    return (
        <div class="fixed right-0 bottom-0 left-0 z-50 h-16 border-t border-t-zinc-200 bg-white">
            <div class="wrap grid grid-cols-4">
                <button type="button" class={buttonStyle}>
                    <Icon icon="ph:squares-four" width="24" />
                    <span>Dashboard</span>
                </button>

                <button type="button" class={buttonStyle}>
                    <Icon icon="lucide:box" width="24" />
                    <span>Products</span>
                </button>

                <button type="button" class={buttonStyle}>
                    <Icon icon="ph:receipt" width="24" />
                    <span>Orders</span>
                </button>

                <button type="button" class={buttonStyle}>
                    <Icon icon="mdi:menu" width="24" />
                    <span>More</span>
                </button>
            </div>
        </div>
    );
};

export default Dock;
