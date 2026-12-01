export function createPlayer(config, world) {
  const start = { x: world.width / 2, y: world.height / 2 };
  return {
    x: start.x,
    y: start.y,
    radius: config.player.radius,
    speed: config.player.speed,
    hp: config.player.maxHp,
    maxHp: config.player.maxHp,
    hunger: config.player.maxHunger,
    maxHunger: config.player.maxHunger,
    facing: { x: 0, y: 1 },
    update(dt, state) {
      const axis = state.input.axis();
      const nextX = this.x + axis.x * this.speed * dt;
      const nextY = this.y + axis.y * this.speed * dt;
      const clamped = state.world.clamp(nextX, nextY, this.radius);
      this.x = clamped.x;
      this.y = clamped.y;
      if (axis.x !== 0 || axis.y !== 0) this.facing = axis;
    },
  };
}
