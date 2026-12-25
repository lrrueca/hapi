import { brands, badges, tags } from './options.js';

document.addEventListener('alpine:init', () => {
  Alpine.store('catalog', {
    products: [],
    nextCursor: null,
    hasMore: false,

    query: '',
    brands,
    badges,
    tags,

    activeBrand: null,

    async searchProducts(loadMore = false) {
      const status = Alpine.store('status');

      if (status.isLoading()) return;

      status.loading('Loading products. Please wait...');

      try {
        const params = {
          query: this.query,

          brands: _.tail(this.brands)
            .filter((x) => x.selected)
            .map((x) => x.value),

          badges: _.tail(this.badges)
            .filter((x) => x.selected)
            .map((x) => x.value),

          tags: _.tail(this.tags)
            .filter((x) => x.selected)
            .map((x) => x.value),

          nextCursor: loadMore ? this.nextCursor : null,
        };

        const resp = await axios.post('/dealer/api/search-products', params);
        const { products, nextCursor, hasMore } = resp.data.data;

        this.nextCursor = nextCursor;
        this.hasMore = hasMore;

        if (loadMore) {
          this.products.push(...products);
        } else {
          this.products = products;
        }

        status.reset();
      } catch (err) {
        status.error('An unexpected error has occurred.');
        console.log(err);
      }
    },

    selectOption(param, index, selected) {
      switch (param) {
        case 'brands':
        case 'badges':
        case 'tags':
          const options = this[param];

          if (index === 0) {
            _.map(options, (item) => {
              item.selected = selected;
            });

            return;
          }

          const allSelected = _.every(options, (item, idx) => {
            return idx === 0 || item.selected;
          });

          options[0].selected = allSelected;
          break;

        default:
        // do nothing
      }
    },

    setActiveBrand(brand) {
      if (brand === this.activeBrand) return;

      _.map(this.brands, (x) => {
        x.selected = x.value === brand;
      });

      this.activeBrand = brand;

      this.searchProducts();
    },

    clearSelection() {
      this.query = '';

      _.map(this.brands, (x) => {
        x.selected = false;
      });

      _.map(this.badges, (x) => {
        x.selected = false;
      });

      _.map(this.tags, (x) => {
        x.selected = false;
      });
    },
  });
});
