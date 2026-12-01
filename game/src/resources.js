export function createResources(config, world) {
  const nodes = world.resourceNodes.map((n) => ({
    ...n,
    active: true,
    respawnTimer: 0,
    respawnSeconds: config.gather.respawnSeconds,
  }));

  const kindMeta = {
    sap: { item: 'sap', label: 'Amber Sap', icon: 'S', short: 'Sap' },
    stone: { item: 'stone', label: 'Stone', icon: 'R', short: 'Stone' },
    fiber: { item: 'fiber', label: 'Fiber Pod', icon: 'F', short: 'Fiber' },
  };

  const floatingTexts = []; // {x,y,text,color,ttl,maxTtl}

  function spawnText(x, y, text, color = '#fff2cc') {
    // 1.9s so the pickup tag survives long enough to be read in a screenshot.
    floatingTexts.push({ x, y: y - 10, text, color, ttl: 1.9, maxTtl: 1.9 });
  }

  function tryGather(state) {
    const p = state.player;
    const gatherRadius = config.gather.radius;
    let best = null;
    let bestDist = gatherRadius;
    for (const node of nodes) {
      if (!node.active) continue;
      const d = Math.hypot(node.x - p.x, node.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    }
    if (!best) {
      state.message = 'No resource nearby. Move close to a node and press E.';
      return false;
    }
    const meta = kindMeta[best.kind] || { item: best.kind, label: best.kind, icon: '?', short: best.kind };
    const ok = state.inventory.add(meta.item, 1, { icon: meta.icon, label: meta.label });
    if (!ok) {
      state.message = 'Inventory full. Craft or use items first.';
      return false;
    }
    best.active = false;
    best.respawnTimer = best.respawnSeconds;
    state.message = `Gathered +1 ${meta.short}.`;
    spawnText(best.x, best.y, `+1 ${meta.short}`, '#ffe4b0');
    return true;
  }

  return {
    nodes,
    floatingTexts,
    tryGather,
    spawnText,
    update(dt, state) {
      for (const node of nodes) {
        if (node.active) continue;
        node.respawnTimer -= dt;
        if (node.respawnTimer <= 0) {
          node.active = true;
          node.respawnTimer = 0;
        }
      }
      for (let i = floatingTexts.length - 1; i >= 0; i--) {
        const t = floatingTexts[i];
        t.ttl -= dt;
        t.y -= 18 * dt;
        if (t.ttl <= 0) floatingTexts.splice(i, 1);
      }
      // E key gathers nearest active node in range
      if (state.input.wasPressed('e')) {
        tryGather(state);
      }
      // Mouse click also gathers if click lands near an active node and player is close enough
      if (state.player.lastClickWorld) {
        const wc = state.player.lastClickWorld;
        for (const node of nodes) {
          if (!node.active) continue;
          const clickDist = Math.hypot(node.x - wc.x, node.y - wc.y);
          const playerDist = Math.hypot(node.x - state.player.x, node.y - state.player.y);
          if (clickDist <= node.radius + 12 && playerDist <= config.gather.radius) {
            // consume this click-target as gather intent by clearing it
            state.player.lastClickWorld = null;
            tryGather(state);
            break;
          }
        }
      }
    },
  };
}
