document.addEventListener('alpine:init', () => {
    Alpine.store('catalog', {
        products: [],

        loading: false,

        searchParams: {
            query: '',
        },

        async searchProducts(limit) {
            this.loading = true;

            setTimeout(async () => {
                try {
                    const resp = await axios.post(
                        '/dealer/api/search-products',
                        {
                            ...this.searchParams,
                            limit,
                        },
                    );

                    const { data } = resp.data;

                    this.products = data.products;
                } catch (err) {
                    alert('Oops! Something went wrong.');
                    console.log(err);
                }

                this.loading = false;
            }, 4000);
        },
    });
});
