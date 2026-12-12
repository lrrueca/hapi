import type { FC } from 'hono/jsx';

export const Pagination: FC = () => {
    return (
        <div class="flex justify-center place-self-center">
            <div class="join">
                <button class="join-item btn">«</button>
                <button class="join-item btn">Page 22</button>
                <button class="join-item btn">»</button>
            </div>
        </div>
    );
};
