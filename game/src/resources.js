export function createResources(config, world) {
  // T3 will add gather interaction/inventory transfer. For T1 we expose the static world nodes as visible resources.
  const nodes = world.resourceNodes.map((n) => ({ ...n }));
  return {
    nodes,
    update() {
      // T3: gather, depletion, respawn.
    },
  };
}
