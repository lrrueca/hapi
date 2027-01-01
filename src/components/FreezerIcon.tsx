import type { FC } from 'hono/jsx';

// Components built from the artwork in public/svg/freezer-*.svg.
// The viewBox and stroke styling are fixed here; callers control
// size and other attributes by spreading their props last.

export interface FreezerIconProps {
  width?: number | string;
  height?: number | string;
  class?: string;
}

export const FreezerBase: FC<FreezerIconProps> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    fill="none"
    stroke="currentColor"
    stroke-width="16"
    stroke-linecap="round"
    stroke-linejoin="round"
    role="img"
    aria-label="Freezer Cabinet"
    {...props}
  >
    <path d="M24,88 L48,48 H208 L232,88" />
    <rect x="24" y="88" width="208" height="104" rx="8" />
    <path d="M32,192 V208 H224 V192" />
  </svg>
);

export const FreezerPlus: FC<FreezerIconProps> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    fill="none"
    stroke="currentColor"
    stroke-width="16"
    stroke-linecap="round"
    stroke-linejoin="round"
    role="img"
    aria-label="Freezer Cabinet Plus"
    {...props}
  >
    <path d="M24,88 L48,48 H208 L232,88" />
    <rect x="24" y="88" width="208" height="104" rx="8" />
    <path d="M32,192 V208 H224 V192" />
    <path d="M104,140 H152" />
    <path d="M128,116 V164" />
  </svg>
);

export const FreezerMinus: FC<FreezerIconProps> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    fill="none"
    stroke="currentColor"
    stroke-width="16"
    stroke-linecap="round"
    stroke-linejoin="round"
    role="img"
    aria-label="Freezer Cabinet Minus"
    {...props}
  >
    <path d="M24,88 L48,48 H208 L232,88" />
    <rect x="24" y="88" width="208" height="104" rx="8" />
    <path d="M32,192 V208 H224 V192" />
    <path d="M104,140 H152" />
  </svg>
);
