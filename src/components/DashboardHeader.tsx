import type { FC } from 'hono/jsx';
import { FreezerBase } from './FreezerIcon';
import { Icon } from './Icon.js';

// Most headers take an Iconify icon name; custom SVGs that live
// outside the Iconify sets (e.g. the freezer cabinet) use
// `freezerIcon` instead.
type DashboardHeaderProps =
  { header: string; icon: string } | { header: string; freezerIcon: true };

export const DashboardHeader: FC<DashboardHeaderProps> = (props) => {
  const { header } = props;
  return (
    <div class="flex flex-row items-center gap-2 self-center">
      {'freezerIcon' in props ? (
        <FreezerBase width={24} height={24} />
      ) : (
        <Icon icon={props.icon} />
      )}
      <h2 class="text-xl font-semibold text-gray-500">{header}</h2>
    </div>
  );
};
