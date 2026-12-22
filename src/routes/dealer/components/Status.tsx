import { Icon } from '@components/Icon';

const Status = () => {
  return (
    <div x-show="$store.status.show" class="flex justify-center py-12">
      <div class="flex flex-col items-center justify-center gap-6">
        <template x-if="$store.status.isLoading()">
          <span class="loading loading-bars loading-xl"></span>
        </template>

        <template x-if="$store.status.isSuccess()">
          <Icon icon="mdi:check-outline" width="46" height="46" />
        </template>

        <template x-if="$store.status.isError()">
          <Icon icon="mdi:alert-circle-outline" width="46" height="46" />
        </template>

        <span class="italic" x-text="$store.status.text"></span>
      </div>
    </div>
  );
};

export default Status;
