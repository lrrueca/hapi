import type { FC } from 'hono/jsx';
import _ from 'lodash';

const Options: FC<{ label: string; param: string }> = ({ label, param }) => {
  return (
    <fieldset class="fieldset gap-2">
      <legend class="fieldset-legend mb-2 text-sm font-normal text-gray-400">
        {label}
      </legend>

      <template x-for={`(item, index) in $store.catalog.${param}`}>
        <label class="group flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            name="badge"
            x-model="item.selected"
            x-bind:value="item.value"
            x-on:change={`$store.catalog.selectOption('${param}', index, $el.checked)`}
            class="checkbox checkbox-sm checkbox-primary rounded-md"
          />
          <span
            class="text-base-content/80 group-hover:text-base-content text-sm"
            x-text="item.label"
          ></span>
        </label>
      </template>
    </fieldset>
  );
};

export default Options;
