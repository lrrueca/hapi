import type { FC } from 'hono/jsx';

// Component built from the artwork in public/svg/calendar-plus.svg
// (a variation of ph:calendar with the "12" replaced by a plus).
// The viewBox and fill styling are fixed here; callers control
// size and other attributes by spreading their props last.

export interface CalendarIconProps {
  width?: number | string;
  height?: number | string;
  class?: string;
}

export const IconCalendarPlus: FC<CalendarIconProps> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    fill="currentColor"
    role="img"
    aria-label="Calendar Plus"
    {...props}
  >
    <path d="M0 0h256v256H0z" fill="none" />
    <path d="M208 32h-24v-8a8 8 0 0 0-16 0v8H88v-8a8 8 0 0 0-16 0v8H48a16 16 0 0 0-16 16v160a16 16 0 0 0 16 16h160a16 16 0 0 0 16-16V48a16 16 0 0 0-16-16M72 48v8a8 8 0 0 0 16 0v-8h80v8a8 8 0 0 0 16 0v-8h24v32H48V48Zm136 160H48V96h160zM122 120A8 8 0 0 1 130 112L138 112A8 8 0 0 1 146 120L146 144L162 144A8 8 0 0 1 170 152A8 8 0 0 1 162 160L146 160L146 176A8 8 0 0 1 138 184L122 184A8 8 0 0 1 114 176L114 160L98 160A8 8 0 0 1 90 152A8 8 0 0 1 98 144L122 144L122 120Z" />
  </svg>
);
