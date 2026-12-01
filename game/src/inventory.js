export function createInventory(config) {
  const slots = Array.from({ length: config.inventory.slots }, () => ({ item: null, count: 0, icon: null, label: '' }));
  return {
    slots,
    selected: 0,
    add(item, amount = 1, meta = {}) {
      const existing = this.slots.find((s) => s.item === item);
      if (existing) {
        existing.count += amount;
        if (meta.icon) existing.icon = meta.icon;
        if (meta.label) existing.label = meta.label;
        return true;
      }
      const empty = this.slots.find((s) => !s.item);
      if (!empty) return false;
      empty.item = item;
      empty.count = amount;
      empty.icon = meta.icon || item[0].toUpperCase();
      empty.label = meta.label || item;
      return true;
    },
    remove(item, amount = 1) {
      const slot = this.slots.find((s) => s.item === item && s.count > 0);
      if (!slot) return false;
      slot.count -= amount;
      if (slot.count <= 0) {
        slot.item = null;
        slot.count = 0;
        slot.icon = null;
        slot.label = '';
      }
      return true;
    },
    count(item) {
      const slot = this.slots.find((s) => s.item === item);
      return slot ? slot.count : 0;
    },
    select(index) {
      if (index >= 0 && index < this.slots.length) this.selected = index;
    },
    selectedSlot() {
      return this.slots[this.selected];
    },
    update(_dt, state) {
      const input = state.input;
      // Number keys 1-5
      for (let i = 1; i <= this.slots.length; i++) {
        if (input.keys.has(String(i))) {
          this.selected = i - 1;
        }
      }
      // Mouse click on hotbar area: handled in render/hud by simple bounds? For T2 keep keyboard+number.
    },
  };
}