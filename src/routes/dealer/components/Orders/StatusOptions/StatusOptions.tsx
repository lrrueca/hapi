import { cx } from 'hono/css';
import styles from './StatusOptions.styles';
import { orderStatusOptions } from '@/lib/config/orders.config';
import _ from 'lodash';

const statusOptions = _.map(orderStatusOptions[0], (v, k) => {
  return {
    label: v,
    value: k,
  };
});

const StatusOptions = () => {
  return (
    <div
      class={cx('scrollbar-hide overflow-x-auto pt-1', styles.scrollbarHide)}
    >
      <div
        class="tabs tabs-sm flex-nowrap gap-2 lg:gap-4"
        x-data={JSON.stringify({ statusOptions })}
      >
        <template x-for="(item, index) in statusOptions">
          <div>
            {/* All orders */}
            <template x-if="index === 0">
              <div>
                <template x-if="$store.orders.activeTab === null">
                  <a
                    role="tab"
                    class={cx(
                      'tab border border-gray-50 px-2 text-nowrap',
                      styles.activeTab,
                    )}
                  >
                    All Orders
                  </a>
                </template>
                <template x-if="$store.orders.activeTab !== null">
                  <a
                    role="tab"
                    x-on:click="$store.orders.setActiveTab(null)"
                    class="tab cursor-pointer border border-gray-50 px-2 text-nowrap"
                  >
                    All Orders
                  </a>
                </template>
              </div>
            </template>

            {/* Other brands */}
            <template x-if="index > 0">
              <div>
                <template x-if="$store.orders.activeTab === item.value">
                  <a
                    role="tab"
                    class={cx(
                      'tab border border-gray-50 px-2 text-nowrap',
                      styles.activeTab,
                    )}
                    x-text="item.label"
                  ></a>
                </template>
                <template x-if="$store.orders.activeTab !== item.value">
                  <a
                    role="tab"
                    x-on:click="$store.orders.setActiveTab(item.value)"
                    class="tab cursor-pointer border border-gray-50 px-2 text-nowrap"
                    x-text="item.label"
                  ></a>
                </template>
              </div>
            </template>
          </div>
        </template>
      </div>
    </div>
  );
};

export default StatusOptions;
