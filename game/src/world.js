import { createRng } from './rng.js';

// The vale: a petrified forest floor the Wanderer can cross, with stone trees, dry grass, pods and amber seams.
// Layout is seeded so the same map loads every time (screenshots and repeat runs stay identical).
export function createWorld(config) {
  const rng = createRng(0x57ee1a0d);
  const width = config.world.width;
  const height = config.world.height;
  const margin = 90;

  const spots = [];
  const clear = (x, y, minDist) => spots.every((s) => Math.hypot(s.x - x, s.y - y) >= minDist);
  const place = (minDist) => {
    for (let attempt = 0; attempt < 60; attempt++) {
      const x = rng.between(margin, width - margin);
      const y = rng.between(margin, height - margin);
      if (clear(x, y, minDist)) {
        spots.push({ x, y });
        return { x, y };
      }
    }
    const x = rng.between(margin, width - margin);
    const y = rng.between(margin, height - margin);
    spots.push({ x, y });
    return { x, y };
  };

  const trees = [];
  for (let i = 0; i < 44; i++) {
    const p = place(150);
    trees.push({
      ...p,
      radius: rng.between(22, 30),
      lean: rng.between(-0.22, 0.22),
      height: rng.between(66, 104),
      amber: i % 11 === 0,
      seed: rng.int(1, 1e6),
    });
  }

  const stones = [];
  for (let i = 0; i < 26; i++) {
    const p = place(120);
    stones.push({ ...p, radius: rng.between(13, 22), seed: rng.int(1, 1e6) });
  }

  const shrubs = [];
  for (let i = 0; i < 34; i++) {
    const p = place(95);
    shrubs.push({ ...p, radius: rng.between(9, 14), pods: rng.int(1, 3), seed: rng.int(1, 1e6) });
  }

  const grassTufts = [];
  for (let i = 0; i < 220; i++) {
    grassTufts.push({
      x: rng.between(20, width - 20),
      y: rng.between(20, height - 20),
      h: rng.between(6, 14),
      sway: rng.between(0, Math.PI * 2),
      dry: rng.next() < 0.45,
    });
  }

  const pebbles = [];
  for (let i = 0; i < 150; i++) {
    pebbles.push({
      x: rng.between(10, width - 10),
      y: rng.between(10, height - 10),
      r: rng.between(1.5, 3.5),
    });
  }

  // Amber seams sit on amber trees, stone caches on boulders, fiber pods on the driest shrubs (T3 gathers these).
  const amberTrees = trees.filter((t) => t.amber);
  const resourceNodes = [
    ...amberTrees.map((t) => ({ kind: 'sap', label: 'Amber Sap', x: t.x, y: t.y + 6, radius: 18, stock: 3, anchor: t })),
    ...stones.slice(0, 9).map((s) => ({ kind: 'stone', label: 'Stone', x: s.x, y: s.y, radius: 16, stock: 3, anchor: s })),
    ...shrubs.slice(0, 12).map((s) => ({ kind: 'fiber', label: 'Fiber Pod', x: s.x, y: s.y, radius: 14, stock: 2, anchor: s })),
  ];

  const spawn = { x: width * 0.28, y: height * 0.55 };

  const world = {
    width,
    height,
    tileSize: config.tileSize,
    spawn,
    trees,
    stones,
    shrubs,
    grassTufts,
    pebbles,
    resourceNodes,
    camera: { x: 0, y: 0 },
    clamp(x, y, radius = 0) {
      return {
        x: Math.max(radius, Math.min(this.width - radius, x)),
        y: Math.max(radius, Math.min(this.height - radius, y)),
      };
    },
    // Smooth follow: the camera eases toward the player instead of snapping, and stops at the map edge.
    updateCamera(player, dt) {
      const maxX = this.width - config.width;
      const maxY = this.height - config.height;
      const wantedX = Math.max(0, Math.min(maxX, player.x - config.width / 2));
      const wantedY = Math.max(0, Math.min(maxY, player.y - config.height / 2));
      const t = Math.min(1, config.camera.smoothing * dt);
      this.camera.x += (wantedX - this.camera.x) * t;
      this.camera.y += (wantedY - this.camera.y) * t;
    },
    resetCamera(player) {
      this.camera.x = Math.max(0, Math.min(this.width - config.width, player.x - config.width / 2));
      this.camera.y = Math.max(0, Math.min(this.height - config.height, player.y - config.height / 2));
    },
    // Stone trees and solid placements block movement.
    resolveCollision(entity, placements = []) {
      for (const tree of this.trees) {
        const dx = entity.x - tree.x;
        const dy = entity.y - tree.y;
        const minDist = tree.radius * 0.55 + entity.radius;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist && dist > 0.0001) {
          const push = (minDist - dist) / dist;
          entity.x += dx * push;
          entity.y += dy * push;
        }
      }
      for (const p of placements) {
        if (!p.solid) continue;
        const dx = entity.x - p.x;
        const dy = entity.y - p.y;
        const minDist = (p.radius || 20) + entity.radius;
        const dist = Math.hypot(dx, dy);
        if (dist < minDist && dist > 0.0001) {
          const push = (minDist - dist) / dist;
          entity.x += dx * push;
          entity.y += dy * push;
        } else if (dist <= 0.0001) {
          entity.x += minDist;
        }
      }
      const clamped = this.clamp(entity.x, entity.y, entity.radius);
      entity.x = clamped.x;
      entity.y = clamped.y;
    },
    nearestNode(x, y, maxDistance) {
      let best = null;
      let bestDist = maxDistance;
      for (const node of this.resourceNodes) {
        const d = Math.hypot(node.x - x, node.y - y);
        if (d < bestDist) {
          bestDist = d;
          best = node;
        }
      }
      return best;
    },
  };

  world.resetCamera({ x: spawn.x, y: spawn.y });
  return world;
}
