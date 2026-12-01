export function createCrafting(config) {
  const recipes = [
    { id: 'campfire', name: 'Campfire', cost: { stone: 3, fiber: 2 }, kind: 'place', desc: 'Light + safe zone' },
    { id: 'fence', name: 'Root Fence', cost: { fiber: 3, sap: 1 }, kind: 'place', desc: 'Blocks movement' },
    { id: 'torch', name: 'Torch', cost: { sap: 1, fiber: 1 }, kind: 'item', desc: 'Portable light' },
    { id: 'berry', name: 'Berry Food', cost: { fiber: 1 }, kind: 'food', desc: `+${config.food.berryHunger} Hunger` },
  ];

  const placements = []; // {id,type,x,y,radius,glowRadius,solid}
  const floatingTexts = [];

  function spawnText(x, y, text, color = '#fff2cc') {
    floatingTexts.push({ x, y: y - 10, text, color, ttl: 1.9, maxTtl: 1.9 });
  }

  function canAfford(inv, cost) {
    for (const [item, amt] of Object.entries(cost)) {
      if (inv.count(item) < amt) return { ok: false, missing: item, need: amt - inv.count(item) };
    }
    return { ok: true };
  }

  function pay(inv, cost) {
    for (const [item, amt] of Object.entries(cost)) inv.remove(item, amt);
  }

  function placeNearPlayer(state, type) {
    const p = state.player;
    const f = p.facing || { x: 0, y: 1 };
    const fl = Math.hypot(f.x, f.y) || 1;
    const nx = f.x / fl;
    const ny = f.y / fl;
    const dist = config.build.distance;
    let x = p.x + nx * dist;
    let y = p.y + ny * dist;
    x = Math.max(30, Math.min(state.world.width - 30, x));
    y = Math.max(30, Math.min(state.world.height - 30, y));
    const base = { id: `${type}-${placements.length + 1}`, type, x, y };
    if (type === 'campfire') {
      placements.push({ ...base, radius: 18, glowRadius: 120, solid: false, safeRadius: 110 });
    } else if (type === 'fence') {
      placements.push({ ...base, radius: 22, solid: true, hp: 60 });
    }
    return base;
  }

  function craft(id, state) {
    const recipe = recipes.find((r) => r.id === id);
    if (!recipe) {
      state.message = `Unknown recipe: ${id}`;
      return false;
    }
    const inv = state.inventory;
    const afford = canAfford(inv, recipe.cost);
    if (!afford.ok) {
      const name = afford.missing;
      state.message = `Need ${afford.need} more ${name}.`;
      return false;
    }
    pay(inv, recipe.cost);

    if (recipe.kind === 'place') {
      const placed = placeNearPlayer(state, recipe.id);
      state.message = `Built ${recipe.name}.`;
      // Below the fire: above it the tag plate covered the Wanderer's cloak (measured
      // cloak pixels 178 -> 6) while the build confirmation was on screen.
      spawnText(placed.x, placed.y + 34, recipe.name, '#ffd45e');
    } else if (recipe.kind === 'food') {
      inv.add('berry', 1, { icon: 'B', label: 'Berry' });
      state.message = `Crafted Berry Food (+${config.food.berryHunger} Hunger when eaten).`;
      spawnText(state.player.x, state.player.y - 16, '+1 Berry', '#ff9aa8');
    } else if (recipe.kind === 'item') {
      inv.add('torch', 1, { icon: 'T', label: 'Torch' });
      state.message = 'Crafted Torch (portable light).';
      spawnText(state.player.x, state.player.y - 16, '+1 Torch', '#ffd45e');
    }
    return true;
  }

  function update(dt, state) {
    // Floating text
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const t = floatingTexts[i];
      t.ttl -= dt;
      t.y -= 18 * dt;
      if (t.ttl <= 0) floatingTexts.splice(i, 1);
    }
    // Craft keys: C=campfire, V=fence (F conflicts with nothing, but F is convenient; use V to be safe? no, F is fine), T=torch, B=berry
    if (state.input.wasPressed('c')) craft('campfire', state);
    if (state.input.wasPressed('f')) craft('fence', state);
    if (state.input.wasPressed('t')) craft('torch', state);
    if (state.input.wasPressed('b')) craft('berry', state);
  }

  return {
    recipes,
    placements,
    floatingTexts,
    craft,
    canAfford,
    update,
  };
}
