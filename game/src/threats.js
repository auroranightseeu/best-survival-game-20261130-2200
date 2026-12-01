export function createThreats(config) {
  const cfg = config.threats;
  const enemies = [];
  let spawnTimer = 2.5; // small delay before first night spawn
  let hits = 0;
  let nextId = 1;

  function clampToWorld(x, y, radius, world) {
    return {
      x: Math.max(radius, Math.min(world.width - radius, x)),
      y: Math.max(radius, Math.min(world.height - radius, y)),
    };
  }

  function blockedBySolid(x, y, radius, placements, world) {
    for (const p of placements) {
      if (!p.solid) continue;
      const pr = p.radius || 20;
      const dx = x - p.x;
      const dy = y - p.y;
      const minDist = pr + radius;
      if (dx * dx + dy * dy < minDist * minDist) return true;
    }
    if (x < radius || y < radius || x > world.width - radius || y > world.height - radius) return true;
    return false;
  }

  function resolveEnemyCollisions(enemy, placements, world) {
    for (const p of placements) {
      if (!p.solid) continue;
      const dx = enemy.x - p.x;
      const dy = enemy.y - p.y;
      const minDist = (p.radius || 20) + enemy.radius;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist && dist > 0.0001) {
        const push = (minDist - dist) / dist;
        enemy.x += dx * push;
        enemy.y += dy * push;
      } else if (dist <= 0.0001) {
        enemy.x += minDist;
      }
    }
    const clamped = clampToWorld(enemy.x, enemy.y, enemy.radius, world);
    enemy.x = clamped.x;
    enemy.y = clamped.y;
  }

  function nearestCampfire(x, y, placements) {
    let best = null;
    let bestDist = Infinity;
    for (const p of placements) {
      if (p.type !== 'campfire') continue;
      const d = Math.hypot(x - p.x, y - p.y);
      if (d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    return best ? { campfire: best, dist: bestDist } : null;
  }

  function pickSpawnPoint(state) {
    const player = state.player;
    const world = state.world;
    const placements = state.crafting.placements || [];
    for (let i = 0; i < 24; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = cfg.spawnDistanceMin + Math.random() * (cfg.spawnDistanceMax - cfg.spawnDistanceMin);
      let x = player.x + Math.cos(angle) * dist;
      let y = player.y + Math.sin(angle) * dist;
      const c = clampToWorld(x, y, cfg.radius + 4, world);
      x = c.x; y = c.y;
      if (Math.hypot(x - player.x, y - player.y) < cfg.spawnDistanceMin * 0.7) continue;
      if (blockedBySolid(x, y, cfg.radius, placements, world)) continue;
      const nearFire = nearestCampfire(x, y, placements);
      if (nearFire && nearFire.dist < (nearFire.campfire.safeRadius || cfg.campfireFearRadius) + 30) continue;
      return { x, y };
    }
    const fx = player.x < world.width / 2 ? world.width - 120 : 120;
    const fy = player.y < world.height / 2 ? world.height - 120 : 120;
    return clampToWorld(fx, fy, cfg.radius + 4, world);
  }

  function makeEnemy(x, y) {
    return {
      id: `rw-${nextId++}`,
      x,
      y,
      radius: cfg.radius,
      speed: cfg.speed,
      hp: 40,
      maxHp: 40,
      attackCooldown: 0,
      hitFlash: 0,
      state: 'chase',
    };
  }

  function spawnAt(x, y) {
    const e = makeEnemy(x, y);
    enemies.push(e);
    return e;
  }

  function clear() {
    enemies.length = 0;
    spawnTimer = 2.5;
  }

  function spawn(state) {
    if (enemies.length >= cfg.maxEnemies) return null;
    const p = pickSpawnPoint(state);
    const e = spawnAt(p.x, p.y);
    state.message = 'A Rootwraith stirs in the dark...';
    return e;
  }

  function update(dt, state) {
    if (state.gameOver) return;

    const dn = state.dayNight;
    const nightActive = dn.phase === 'night' || dn.phase === 'dusk';

    if (nightActive) {
      spawnTimer -= dt;
      if (spawnTimer <= 0 && enemies.length < cfg.maxEnemies) {
        spawn(state);
        spawnTimer = cfg.spawnIntervalSeconds;
      }
    } else {
      spawnTimer = Math.min(spawnTimer, 2.5);
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.retreat = (e.retreat || 0) + dt;
        if (e.retreat > 2.5) enemies.splice(i, 1);
      }
      return;
    }

    const player = state.player;
    const placements = state.crafting.placements || [];
    const world = state.world;

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);
      if (e.attackCooldown > 0) e.attackCooldown = Math.max(0, e.attackCooldown - dt);

      const toPlayerX = player.x - e.x;
      const toPlayerY = player.y - e.y;
      const distPlayer = Math.hypot(toPlayerX, toPlayerY) || 1;
      let dirX = toPlayerX / distPlayer;
      let dirY = toPlayerY / distPlayer;

      const nearFire = nearestCampfire(e.x, e.y, placements);
      let feared = false;
      if (nearFire) {
        const safeR = nearFire.campfire.safeRadius || cfg.campfireFearRadius;
        if (nearFire.dist < safeR) {
          const fx = e.x - nearFire.campfire.x;
          const fy = e.y - nearFire.campfire.y;
          const fd = Math.hypot(fx, fy) || 1;
          dirX = fx / fd;
          dirY = fy / fd;
          feared = true;
          e.state = 'feared';
        } else {
          e.state = 'chase';
        }
      } else {
        e.state = 'chase';
      }

      const step = e.speed * dt;
      e.x += dirX * step;
      resolveEnemyCollisions(e, placements, world);
      e.y += dirY * step;
      resolveEnemyCollisions(e, placements, world);

      const contactDist = Math.hypot(player.x - e.x, player.y - e.y);
      const touchR = e.radius + player.radius - 2;
      if (contactDist <= touchR && e.attackCooldown <= 0) {
        const dmg = cfg.damage;
        player.hp = Math.max(0, player.hp - dmg);
        e.attackCooldown = cfg.attackCooldownSeconds;
        hits += 1;
        e.hitFlash = 0.2;
        state.hitFlash = 0.35;
        state.message = `Rootwraith hit you for ${dmg} HP!`;
        if (state.resources && state.resources.spawnText) {
          state.resources.spawnText(player.x, player.y, `-${dmg} HP`, '#ff6b6b');
        }
        if (player.hp <= 0) {
          player.hp = 0;
          state.gameOver = true;
          state.gameOverReason = 'slain by a Rootwraith';
          state.gameOverDay = dn.dayCount;
          state.message = 'You fell in Stillroot Vale. Press R to restart.';
        }
      }

      if (!feared) {
        for (const p of placements) {
          if (!p.solid) continue;
          const dx = e.x - p.x;
          const dy = e.y - p.y;
          const minDist = (p.radius || 20) + e.radius;
          const d = Math.hypot(dx, dy);
          if (d < minDist && d > 0.0001) {
            const push = (minDist - d) / d;
            e.x += dx * push;
            e.y += dy * push;
          }
        }
      }
    }
  }

  return {
    enemies,
    get hits() { return hits; },
    spawnAt,
    spawn,
    clear,
    update,
  };
}
