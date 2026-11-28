import type { FC } from 'hono/jsx';
import Brand from './Brand';

const Head: FC = () => {
    return (
        <div class="pt-4 mb-4">
            <div class="flex items-center justify-between">
                <Brand href="/dealer" />
            </div>
        </div>
    );
};

export default Head;
