import type { FC } from 'hono/jsx';

export const AccountPageToolbar: FC = () => {
    return (
        <div class="flex flex-row items-center justify-end gap-2">
            <a
                class="btn btn-sm btn-outline rounded-full border-gray-500 text-gray-500"
                href="/dealer/management/accounts"
            >
                Back
            </a>
        </div>
    );
};
