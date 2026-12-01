export function createHud() {
  return {
    message: '',
    update(_dt, state) {
      this.message = state.message;
    },
  };
}
