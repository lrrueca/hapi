document.addEventListener('alpine:init', () => {
    Alpine.store('productSearch', {
        query: '',

        getSearchParams() {
            return {
                query: this.query,
            };
        },
    });
});
