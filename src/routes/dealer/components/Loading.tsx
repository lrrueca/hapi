import type { FC } from 'hono/jsx';

const Loading: FC<{ show?: string }> = ({ show = 'false' }) => {
    return (
        <div x-show={show} x-cloak class="flex justify-center py-12">
            <span class="loading loading-spinner loading-xl"></span>
        </div>
    );
};

export default Loading;
