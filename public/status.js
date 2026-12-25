document.addEventListener('alpine:init', () => {
  Alpine.store('status', {
    state: 0,
    text: '',
    show: false,

    isIdle() {
      return this.state === 0;
    },

    isLoading() {
      return this.state === 1;
    },

    isSuccess() {
      return this.state === 2;
    },

    isError() {
      return this.state === 3;
    },

    loading(message = 'Processing request. Please wait...') {
      this.state = 1;
      this.text = message;
      this.show = true;

      return this;
    },

    success(message = 'Request completed successfully.') {
      this.state = 2;
      this.text = message;
      this.show = true;

      return this;
    },

    error(message = 'An unexpected error has occurred.') {
      this.state = 3;
      this.text = message;
      this.show = true;

      return this;
    },

    reset() {
      this.state = 0;
      this.text = '';
      this.show = false;

      return this;
    },
  });
});
