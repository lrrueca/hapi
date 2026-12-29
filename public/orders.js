document.addEventListener('alpine:init', () => {
  const formatter = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
  });

  Alpine.store('orders', {
    records: [],
    activeTab: null,
    query: '',
    hasMore: false,
    nextCursor: null,

    async searchOrders(loadMore = false) {
      const status = Alpine.store('status');

      if (status.isLoading()) return;

      status.loading('Loading order history. Please wait...');

      try {
        const resp = await axios.post('/dealer/api/search-orders', {
          query: this.query,
          status: this.activeTab,
        });

        const { orders, nextCursor, hasMore } = resp.data.data;

        this.nextCursor = nextCursor;
        this.hasMore = hasMore;

        if (loadMore) {
          this.records.push(...orders);
        } else {
          this.records = orders;
        }

        status.reset();
      } catch (err) {
        status.error('An unexpected error has occurred.');
        console.log(err);
      }
    },

    formatTotal(recordId) {
      const record = this.records.find((record) => record.id === recordId);
      const total = record ? record.total : '';

      return formatter.format(total);
    },

    setActiveTab(tab) {
      this.activeTab = tab;

      this.searchOrders();
    },
  });
});
