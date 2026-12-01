export function createCrafting() {
  return {
    recipes: [
      { id: 'campfire', name: 'Campfire', cost: { fiber: 2, stone: 1 } },
      { id: 'fence', name: 'Root Fence', cost: { fiber: 2, sap: 1 } },
    ],
    placements: [],
    update() {
      // T0 skeleton: crafting/build interaction in T3.
    },
  };
}
