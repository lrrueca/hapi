import { css } from 'hono/css';

const scrollbarHide = css`
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* IE and Edge */
    &::-webkit-scrollbar {
        display: none; /* Chrome, Safari, Opera */
    }
`;

const activeTab = css`
    background-color: var(--color-zinc-100);
    color: var(--gray-500);
    border-radius: 0.375rem;
`;

export default {
    scrollbarHide,
    activeTab,
};
