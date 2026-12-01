export function createWorld(config) {
  return {
    width: config.world.width,
    height: config.world.height,
    tileSize: config.tileSize,
    obstacles: [],
    clamp(x, y, radius = 0) {
      return {
        x: Math.max(radius, Math.min(this.width - radius, x)),
        y: Math.max(radius, Math.min(this.height - radius, y)),
      };
    },
  };
}
