document.addEventListener('alpine:init', () => {
  const formatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  });

  Alpine.store('cart', {
    items: Alpine.$persist([]),

    addItem(productId, quantity) {
      const i = this.items.findIndex((item) => item.id === productId);

      if (i > -1) {
        this.items[i].quantity += quantity;
      } else {
        this.items.push({ id: productId, quantity });
      }
    },

    removeItem(itemId) {
      this.items = this.items.filter((item) => item.id !== itemId);
    },

    clear() {
      this.items = [];
    },

    setQuantity(productId, quantity) {
      const i = this.items.findIndex((item) => item.id === productId);

      if (i > -1) {
        this.items[i].quantity = quantity;
      }
    },

    countItems() {
      return this.items.length;
    },

    async fetchItems() {
      const status = Alpine.store('status');

      if (status.isLoading()) return;

      status.loading('Loading cart items. Please wait...');

      try {
        const resp = await axios.post('/dealer/api/fetch-cart-items', {
          items: _.map(this.items, (x) => _.pick(x, ['id', 'quantity'])),
        });

        const { items } = resp.data.data;
        this.items = items;

        status.reset();
      } catch (err) {
        status.error('An unexpected error has occurred.');
        console.error(err);
      }
    },

    getItemTotal(itemId) {
      const item = this.items.find((item) => item.id === itemId);
      const total = item ? item.quantity * item.variation.price : 0;

      return formatter.format(total);
    },

    getCartTotal() {
      const total = this.items.reduce(
        (acc, item) => acc + item.quantity * item.variation.price,
        0,
      );

      return formatter.format(total);
    },

    formatPrice(itemId) {
      const item = this.items.find((item) => item.id === itemId);
      const price = item ? item.quantity * item.variation.price : 0;

      return formatter.format(price);
    },

    async submit() {
      if (!this.items.length) return;

      const status = Alpine.store('status');

      status.loading('Submitting order. Please wait...');

      try {
        await axios.post('/dealer/api/submit-order', {
          items: _.map(this.items, (x) =>
            _.pick(x, 'id', 'quantity', 'price', 'variationId'),
          ),
        });

        this.items = [];

        status.success(
          'Order submitted. Redirecting to homepage in a moment...',
        );

        setTimeout(() => {
          window.location.href = '/dealer';
        }, 5000);
      } catch (err) {
        status.success('An unexpected error has occurred.');
        console.error(err);
      }
    },
  });
});
