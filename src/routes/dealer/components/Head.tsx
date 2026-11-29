import type { FC } from 'hono/jsx';
import Brand from './Brand';
import Cart from './Cart';
import Logout from './Logout';

const Head: FC = () => {
    return (
        <div class="mb-4 border-b border-b-zinc-200 py-4">
            <div class="wrap">
                <div class="flex items-center justify-between">
                    <Brand />
                    <div class="flex items-center justify-between gap-4 lg:gap-6">
                        <Cart />
                        <Logout />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Head;
