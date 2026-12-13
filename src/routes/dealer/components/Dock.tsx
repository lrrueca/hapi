import type { FC } from 'hono/jsx';
import { Icon } from '@components/Icon';

const buttonStyle =
    'btn btn-link no-underline flex flex-col items-center justify-center gap-1 text-sm text-gray-500 font-normal h-full mt-1.5';

const Dock: FC = () => {
    return (
        <div class="fixed right-0 bottom-0 left-0 z-2 h-16 border-t border-t-zinc-200 bg-white">
            <div class="wrap grid grid-cols-5">
                <a href="/dealer" class={buttonStyle}>
                    <Icon icon="ph:house-simple" width="24" />
                    <span>Home</span>
                </a>

                <a href="/dealer/orders" class={buttonStyle}>
                    <Icon icon="ph:receipt" width="24" />
                    <span>Orders</span>
                </a>

                <a href="/dealer/scan" class={buttonStyle}>
                    <Icon icon="mdi:barcode-scan" width="24" />
                    <span>Scan</span>
                </a>

                <a href="/dealer/dashboard" class={buttonStyle}>
                    <Icon icon="ph:squares-four" width="24" />
                    <span>Dashboard</span>
                </a>

                <a href="#" class={buttonStyle}>
                    <Icon icon="ph:list" width="24" />
                    <span>More</span>
                </a>
            </div>
        </div>
    );
};

export default Dock;
