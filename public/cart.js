document.addEventListener('alpine:init', () => {
    const formatter = new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    });

    Alpine.store('cart', {
        items: Alpine.$persist([]),

        loading: false,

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

        countItems() {
            return this.items.length;
        },

        async fetchItems() {
            this.loading = true;

            setTimeout(async () => {
                try {
                    const resp = await axios.post(
                        '/dealer/api/fetch-cart-items',
                        {
                            items: this.items,
                        },
                    );

                    const { data } = resp.data;

                    this.items = data.items;
                } catch (err) {
                    alert('Oops! Something went wrong.');
                    console.error(err);
                }

                this.loading = false;
            }, 4000);
        },

        getItemTotal(itemId) {
            const item = this.items.find((item) => item.id === itemId);
            const total = item ? item.quantity * item.price : 0;

            return formatter.format(total);
        },

        getCartTotal() {
            const total = this.items.reduce(
                (acc, item) => acc + item.quantity * item.price,
                0,
            );

            return formatter.format(total);
        },
    });
});
