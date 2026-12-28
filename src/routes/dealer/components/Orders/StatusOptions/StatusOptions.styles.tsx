import { css } from 'hono/css';

const scrollbarHide = css`
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE and Edge */
  &::-webkit-scrollbar {
    display: none; /* Chrome, Safari, Opera */
  }
`;

const activeTab = css`
  background-color: var(--color-white);
  border: thin solid var(--color-gray-300);
  color: var(--gray-500);
  border-radius: 0.325rem;
`;

export default {
  scrollbarHide,
  activeTab,
};
