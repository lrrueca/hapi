document.addEventListener('alpine:init', () => {
    Alpine.store('cart', {
        items: Alpine.$persist([]),

        addItem(product, quantity) {
            const i = this.items.findIndex((item) => item.id === product.id);

            if (i > -1) {
                this.items[i].quantity += quantity;
            } else {
                this.items.push({ id: product.id, quantity });
            }
        },

        removeItem(product) {
            this.items = this.items.filter((item) => item.id !== product.id);
        },

        setQuantity(product, quantity) {
            if (quantity < 1) {
                return this.removeItem(product);
            }

            const i = this.items.findIndex((item) => item.id === product.id);

            if (i > -1) {
                this.items[i].quantity = quantity;
            }
        },

        clear() {
            this.tiems = [];
        },

        count() {
            return this.items.length;
        },

        fetch() {
            return this.items;
        },
    });
});
