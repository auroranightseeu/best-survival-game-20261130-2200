export function createPlayer(config, world) {
  return {
    x: world.spawn.x,
    y: world.spawn.y,
    radius: config.player.radius,
    speed: config.player.speed,
    hp: config.player.maxHp,
    maxHp: config.player.maxHp,
    hunger: config.player.maxHunger,
    maxHunger: config.player.maxHunger,
    facing: { x: 0, y: 1 },
    moving: false,
    walkPhase: 0,
    clicks: 0,
    lastClickWorld: null,
    starving: false,
    update(dt, state) {
      const axis = state.input.axis();
      this.moving = axis.x !== 0 || axis.y !== 0;
      if (this.moving) {
        this.x += axis.x * this.speed * dt;
        this.y += axis.y * this.speed * dt;
        this.facing = axis;
        this.walkPhase += dt * 9;
        state.world.resolveCollision(this);
      }
      if (state.input.consumeClick()) {
        const click = state.input.lastClick;
        this.clicks += 1;
        this.lastClickWorld = {
          x: state.world.camera.x + click.screenX,
          y: state.world.camera.y + click.screenY,
        };
        this.facing = {
          x: this.lastClickWorld.x - this.x,
          y: this.lastClickWorld.y - this.y,
        };
      }

      // Hunger drain (T2): slow drain; starvation damages HP.
      const drain = config.player.hungerDrainPerSecond * dt;
      this.hunger = Math.max(0, this.hunger - drain);
      this.starving = this.hunger <= 0;
      if (this.starving) {
        this.hp = Math.max(0, this.hp - config.player.starvationDamagePerSecond * dt);
      }
    },
    eat(amount) {
      this.hunger = Math.min(this.maxHunger, this.hunger + amount);
    },
  };
}