import type { FC } from 'hono/jsx';

const Loading: FC<{ show?: string; message?: string }> = ({
    show = 'false',
    message,
}) => {
    return (
        <div x-show={show} class="flex justify-center py-12">
            <div class="flex flex-col items-center justify-center gap-6">
                <span class="loading loading-spinner loading-xl"></span>
                <span class="italic">
                    {message ?? 'Loading content. Please wait...'}
                </span>
            </div>
        </div>
    );
};

export default Loading;
