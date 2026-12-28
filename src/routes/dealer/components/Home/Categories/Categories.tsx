import type { FC } from 'hono/jsx';
import { cx } from 'hono/css';
import styles from './Categories.styles';

const Categories: FC = () => {
  return (
    <div
      class={cx('scrollbar-hide overflow-x-auto pt-1', styles.scrollbarHide)}
    >
      <div class="tabs tabs-sm flex-nowrap gap-2 lg:gap-4">
        <template x-for="(item, index) in $store.catalog.brands">
          <div>
            {/* All brands */}
            <template x-if="index === 0">
              <div>
                <template x-if="$store.catalog.activeBrand === null">
                  <a
                    role="tab"
                    class={cx('tab px-2 text-nowrap', styles.activeTab)}
                  >
                    All Brands
                  </a>
                </template>
                <template x-if="$store.catalog.activeBrand !== null">
                  <a
                    role="tab"
                    x-on:click="$store.catalog.setActiveBrand(null)"
                    class="tab cursor-pointer border border-gray-50 px-2 text-nowrap"
                  >
                    All Brands
                  </a>
                </template>
              </div>
            </template>

            {/* Other brands */}
            <template x-if="index > 0">
              <div>
                <template x-if="$store.catalog.activeBrand === item.value">
                  <a
                    role="tab"
                    class={cx(
                      'tab border border-gray-50 px-2 text-nowrap',
                      styles.activeTab,
                    )}
                    x-text="item.label"
                  ></a>
                </template>
                <template x-if="$store.catalog.activeBrand !== item.value">
                  <a
                    role="tab"
                    x-on:click="$store.catalog.setActiveBrand(item.value)"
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

export default Categories;
