import type { FC } from 'hono/jsx';
import { Icon } from '@components/Icon';

const Error: FC<{ show?: string; message?: string }> = ({
  show = 'false',
  message,
}) => {
  return (
    <div x-show={show} class="flex justify-center py-12">
      <div class="flex flex-col items-center justify-center gap-6">
        <Icon icon="mdi:alert-circle-outline" width="46" height="46" />
        <span class="italic">
          {message ?? 'An unexpected error has occurred.'}
        </span>
      </div>
    </div>
  );
};

export default Error;
