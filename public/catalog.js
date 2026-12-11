document.addEventListener('alpine:init', () => {
    Alpine.store('catalog', {
        products: [],

        loading: false,

        searchParams: {
            query: '',
        },

        async searchProducts(limit) {
            this.loading = true;

            try {
                const resp = await fetch('/dealer/api/search-products', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        ...this.searchParams,
                        limit,
                    }),
                });

                const body = await resp.json();
                const { products } = body.data;

                this.products = products;
            } catch (err) {
                alert('Oops! Something went wrong.');
                console.log(err);
            }

            this.loading = false;
        },
    });
});
