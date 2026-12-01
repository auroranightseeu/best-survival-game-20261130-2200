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
        state.world.resolveCollision(this, state.crafting ? state.crafting.placements : []);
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

      // Eat Berry: Q key consumes 1 berry from inventory and restores hunger.
      if (state.input.wasPressed('q')) {
        const berryCount = state.inventory.count('berry');
        if (berryCount > 0) {
          state.inventory.remove('berry', 1);
          const before = this.hunger;
          this.eat(config.food.berryHunger);
          const gained = Math.round((this.hunger - before) * 10) / 10;
          state.message = `Ate Berry: +${gained} Hunger.`;
          if (state.resources && state.resources.spawnText) {
            state.resources.spawnText(this.x, this.y, `+${gained} Hunger`, '#ff8899');
          }
        } else {
          state.message = 'No Berry to eat. Craft Berry Food (B: 1 Fiber).';
        }
      }

      // Hunger drain (T2): slow drain; starvation damages HP.
      const drain = config.player.hungerDrainPerSecond * dt;
      this.hunger = Math.max(0, this.hunger - drain);
      this.starving = this.hunger <= 0;
      if (this.starving) {
        this.hp = Math.max(0, this.hp - config.player.starvationDamagePerSecond * dt);
        if (this.hp <= 0 && !state.gameOver) {
          this.hp = 0;
          state.gameOver = true;
          state.gameOverReason = 'starved in the vale';
          state.gameOverDay = state.dayNight.dayCount;
          state.message = 'You starved in Stillroot Vale. Press R to restart.';
        }
      }
    },
    eat(amount) {
      this.hunger = Math.min(this.maxHunger, this.hunger + amount);
    },
  };
}