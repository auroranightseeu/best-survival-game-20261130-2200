// Deterministic pseudo-random numbers for world layout: one seed, one sequence, same map every load.
export function createRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    between(min, max) {
      return min + next() * (max - min);
    },
    int(min, max) {
      return Math.floor(this.between(min, max + 1));
    },
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
  };
}
