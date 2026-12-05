import { Icon } from "@/components/Icon";
import type { FC } from "hono/jsx";

export const CabconToolbar: FC = () => {
  const header = "Cabcon Management";
  return (
    <div class="w-full md:w-auto place-self-center justify-self-end flex flex-row gap-4">
      {/* search */}
      <label class="input border-gray-400">
        <Icon icon="ph:magnifying-glass-thin" />
        <input id="search" type="search" placeholder="Search" />
      </label>

      {/* filter */}
      <label
        for="drawer-filter"
        class="drawer-button btn btn-outline border-gray-400"
      >
        <Icon icon="ph:funnel-simple-thin" />
      </label>

      {/* add cabcon button */}
      <label for="drawer-new-cabcon-form" class="btn btn-neutral">
        New
      </label>
    </div>
  );
};
