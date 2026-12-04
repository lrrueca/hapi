import type { FC } from 'hono/jsx';
import { cx } from 'hono/css';
import styles from './Categories.styles';

const brands = [
    'Bestseller',
    'Classic',
    'Birthday',
    "Hershey's",
    'Selecta Treats',
    'Boom Boom',
    'Cornetto',
    'Magnum',
];

const Categories: FC = () => {
    return (
        <div class={cx('scrollbar-hide overflow-x-auto', styles.scrollbarHide)}>
            <div class="tabs tabs-sm flex-nowrap gap-2">
                {brands.map((brand: string, index: number) => (
                    <label
                        key={index}
                        class={cx(
                            'tab text-nowrap',
                            index === 0 ? styles.activeTab : null,
                        )}
                    >
                        <input type="radio" name="listings" value={index + 1} />
                        <span class="px-1 md:px-4">{brand}</span>
                    </label>
                ))}
            </div>
        </div>
    );
};

export default Categories;
