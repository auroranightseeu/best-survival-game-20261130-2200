export function createInventory(config) {
  const slots = Array.from({ length: config.inventory.slots }, () => ({ item: null, count: 0 }));
  return {
    slots,
    selected: 0,
    add(item, amount = 1) {
      const existing = this.slots.find((s) => s.item === item);
      if (existing) {
        existing.count += amount;
        return true;
      }
      const empty = this.slots.find((s) => !s.item);
      if (!empty) return false;
      empty.item = item;
      empty.count = amount;
      return true;
    },
    update() {
      // T0 skeleton: selection/crafting integration in T3.
    },
  };
}
