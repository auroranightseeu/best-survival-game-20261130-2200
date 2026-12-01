export function createRenderer(ctx, config) {
  const { width, height } = config;
  const cam = () => ({ x: worldCameraX, y: worldCameraY });
  let worldCameraX = 0;
  let worldCameraY = 0;

  function setCamera(state) {
    worldCameraX = state.world.camera.x;
    worldCameraY = state.world.camera.y;
  }

  function drawGround(state) {
    const w = state.world;
    const c = cam();
    ctx.fillStyle = config.colors.ground;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.translate(-c.x, -c.y);

    // Base earth
    ctx.fillStyle = config.colors.ground;
    ctx.fillRect(0, 0, w.width, w.height);

    // Tile variation
    const ts = w.tileSize;
    const startX = Math.floor(c.x / ts) * ts;
    const startY = Math.floor(c.y / ts) * ts;
    const endX = Math.min(w.width, c.x + width + ts);
    const endY = Math.min(w.height, c.y + height + ts);
    for (let y = startY; y < endY; y += ts) {
      for (let x = startX; x < endX; x += ts) {
        const hash = ((x * 73856093) ^ (y * 19349663)) >>> 0;
        const v = hash % 5;
        if (v === 0) ctx.fillStyle = config.colors.groundLight;
        else if (v === 1) ctx.fillStyle = config.colors.groundDark;
        else ctx.fillStyle = 'rgba(0,0,0,0)';
        if (v < 2) ctx.fillRect(x, y, ts, ts);
      }
    }

    // Pebbles
    for (const p of w.pebbles) {
      if (p.x < c.x - 10 || p.x > c.x + width + 10 || p.y < c.y - 10 || p.y > c.y + height + 10) continue;
      ctx.fillStyle = 'rgba(110,100,85,0.45)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dry grass
    for (const g of w.grassTufts) {
      if (g.x < c.x - 20 || g.x > c.x + width + 20 || g.y < c.y - 20 || g.y > c.y + height + 20) continue;
      ctx.strokeStyle = g.dry ? 'rgba(138,122,69,0.75)' : 'rgba(95,112,66,0.7)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(g.x, g.y);
      ctx.lineTo(g.x + Math.sin(g.sway) * 2.5, g.y - g.h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(g.x + 2, g.y);
      ctx.lineTo(g.x + 2 + Math.sin(g.sway + 0.8) * 2, g.y - g.h * 0.8);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawResourceNode(node) {
    ctx.save();
    ctx.translate(node.x, node.y);
    if (node.kind === 'sap') {
      ctx.fillStyle = 'rgba(217,154,51,0.18)';
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,206,107,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, 12); ctx.lineTo(-2, -8); ctx.lineTo(6, 10);
      ctx.stroke();
      ctx.fillStyle = config.colors.amberGlow;
      ctx.beginPath(); ctx.arc(0, -2, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = config.colors.amber;
      ctx.beginPath(); ctx.arc(4, 5, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (node.kind === 'stone') {
      ctx.fillStyle = 'rgba(160,150,135,0.22)';
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9a9386';
      ctx.beginPath();
      ctx.moveTo(-10, 8); ctx.lineTo(-4, -7); ctx.lineTo(8, -4); ctx.lineTo(12, 7); ctx.lineTo(2, 12); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5e574c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (node.kind === 'fiber') {
      ctx.fillStyle = 'rgba(201,178,106,0.18)';
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a7a45';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(i * 5, 8); ctx.lineTo(i * 3, -8); ctx.stroke();
      }
      ctx.fillStyle = config.colors.pod;
      ctx.beginPath(); ctx.ellipse(-4, -4, 3, 4, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, -2, 3, 4, 0.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawStone(stone) {
    ctx.save();
    ctx.translate(stone.x, stone.y);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(2, stone.radius * 0.55, stone.radius * 1.1, stone.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = config.colors.stone;
    ctx.beginPath();
    ctx.moveTo(-stone.radius, stone.radius * 0.3);
    ctx.lineTo(-stone.radius * 0.4, -stone.radius * 0.8);
    ctx.lineTo(stone.radius * 0.6, -stone.radius * 0.6);
    ctx.lineTo(stone.radius, stone.radius * 0.2);
    ctx.lineTo(stone.radius * 0.2, stone.radius * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = config.colors.stoneDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawShrub(shrub) {
    ctx.save();
    ctx.translate(shrub.x, shrub.y);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.ellipse(0, shrub.radius * 0.6, shrub.radius * 1.2, shrub.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = config.colors.shrub;
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.35;
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.lineTo(Math.cos(a) * shrub.radius, Math.sin(a) * shrub.radius);
      ctx.stroke();
    }
    ctx.fillStyle = config.colors.pod;
    for (let i = 0; i < Math.min(3, shrub.pods); i++) {
      ctx.beginPath();
      ctx.arc(-6 + i * 6, -4 - (i % 2) * 3, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTree(tree) {
    ctx.save();
    ctx.translate(tree.x, tree.y);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(8, 14, tree.radius * 1.15, tree.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    // trunk
    ctx.strokeStyle = config.colors.petrifiedDark;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(tree.lean * 10, -tree.height * 0.45);
    ctx.stroke();
    ctx.strokeStyle = config.colors.petrifiedTrunk;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(tree.lean * 10, -tree.height * 0.45);
    ctx.stroke();
    // branches
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = config.colors.petrifiedTrunk;
    const bx = tree.lean * 10;
    const by = -tree.height * 0.45;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 18, by - 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 20, by - 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, by + 12); ctx.lineTo(bx - 14, by - 2); ctx.stroke();
    // canopy remnant
    ctx.fillStyle = 'rgba(125,138,95,0.22)';
    ctx.beginPath();
    ctx.ellipse(bx, by - 10, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    if (tree.amber) {
      ctx.fillStyle = 'rgba(255,206,107,0.8)';
      ctx.beginPath(); ctx.arc(bx - 2, by + 24, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = config.colors.amber;
      ctx.beginPath(); ctx.arc(bx + 4, by + 30, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawPlayer(state) {
    const c = cam();
    const p = state.player;
    const px = p.x - c.x;
    const py = p.y - c.y;
    const bob = p.moving ? Math.sin(p.walkPhase) * 1.6 : 0;

    ctx.save();
    ctx.translate(px, py);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // cloak/body
    ctx.fillStyle = config.colors.playerCloak;
    ctx.beginPath();
    ctx.moveTo(-10, 10 + bob);
    ctx.lineTo(0, -12 + bob);
    ctx.lineTo(10, 10 + bob);
    ctx.closePath();
    ctx.fill();

    // head
    ctx.fillStyle = config.colors.player;
    ctx.beginPath();
    ctx.arc(0, -11 + bob, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a3928';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // facing indicator (small satchel/tool direction)
    const fx = p.facing.x;
    const fy = p.facing.y;
    const fl = Math.hypot(fx, fy) || 1;
    const nx = fx / fl;
    const ny = fy / fl;
    ctx.strokeStyle = '#4a3928';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 2 + bob);
    ctx.lineTo(nx * 14, 2 + bob + ny * 14);
    ctx.stroke();
    ctx.restore();
  }

  function drawLabels(state) {
    const c = cam();
    ctx.save();
    ctx.font = '12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(239,227,207,0.92)';
    for (const node of state.resources.nodes) {
      const sx = node.x - c.x;
      const sy = node.y - c.y;
      if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;
      const label = node.kind === 'sap' ? 'Amber Sap' : node.kind === 'stone' ? 'Stone' : 'Fiber Pod';
      ctx.fillStyle = 'rgba(20,16,14,0.45)';
      ctx.fillRect(sx - 34, sy - 30, 68, 16);
      ctx.fillStyle = node.kind === 'sap' ? '#ffd27d' : node.kind === 'stone' ? '#ddd2bf' : '#d6c677';
      ctx.fillText(label, sx, sy - 18);
    }
    ctx.restore();
  }

  function drawMouseCursor(state) {
    const m = state.input.mouse;
    if (!m.insideCanvas) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 226, 170, 0.95)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(m.x - 8, m.y);
    ctx.lineTo(m.x + 8, m.y);
    ctx.moveTo(m.x, m.y - 8);
    ctx.lineTo(m.x, m.y + 8);
    ctx.stroke();
    ctx.restore();
  }

  function drawMinimap(state) {
    const mmW = 170;
    const mmH = Math.round(mmW * (state.world.height / state.world.width));
    const x = width - mmW - 14;
    const y = height - mmH - 14;
    ctx.save();
    ctx.fillStyle = 'rgba(20,16,14,0.6)';
    ctx.fillRect(x, y, mmW, mmH);
    ctx.strokeStyle = 'rgba(216,161,75,0.45)';
    ctx.strokeRect(x, y, mmW, mmH);
    const sx = mmW / state.world.width;
    const sy = mmH / state.world.height;
    ctx.fillStyle = '#d8a14b';
    ctx.fillRect(x + state.player.x * sx - 2, y + state.player.y * sy - 2, 4, 4);
    ctx.strokeStyle = 'rgba(239,227,207,0.8)';
    ctx.strokeRect(x + state.world.camera.x * sx, y + state.world.camera.y * sy, width * sx, height * sy);
    ctx.restore();
  }

  function drawHud(state) {
    ctx.save();
    ctx.fillStyle = 'rgba(20,16,14,0.58)';
    ctx.fillRect(12, 12, 430, 108);
    ctx.strokeStyle = 'rgba(216,161,75,0.35)';
    ctx.strokeRect(12, 12, 430, 108);

    ctx.fillStyle = config.colors.text;
    ctx.font = 'bold 18px Trebuchet MS, sans-serif';
    ctx.fillText('Stillroot Vale', 24, 36);
    ctx.font = '14px Trebuchet MS, sans-serif';
    ctx.fillStyle = '#efe3cf';
    ctx.fillText(`Phase: ${state.dayNight.label()}`, 24, 58);
    ctx.fillText(`HP: ${Math.round(state.player.hp)}/${state.player.maxHp}`, 24, 80);
    ctx.fillText(`Hunger: ${Math.round(state.player.hunger)}/${state.player.maxHunger}`, 190, 80);
    ctx.fillText(`Pos: ${Math.round(state.player.x)}, ${Math.round(state.player.y)}  Camera: ${Math.round(state.world.camera.x)}, ${Math.round(state.world.camera.y)}`, 24, 102);

    // Inventory stub
    ctx.fillStyle = 'rgba(20,16,14,0.58)';
    ctx.fillRect(width - 344, 12, 332, 58);
    ctx.strokeStyle = 'rgba(216,161,75,0.35)';
    ctx.strokeRect(width - 344, 12, 332, 58);
    ctx.fillStyle = config.colors.text;
    ctx.fillText('Inventory (5 slots)', width - 332, 32);
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = 'rgba(239,227,207,0.35)';
      ctx.strokeRect(width - 332 + i * 64, 40, 52, 22);
      ctx.fillStyle = 'rgba(239,227,207,0.7)';
      ctx.fillText(String(i + 1), width - 326 + i * 64, 56);
    }

    // Bottom message
    ctx.fillStyle = 'rgba(20,16,14,0.64)';
    ctx.fillRect(12, height - 42, width - 24, 30);
    ctx.fillStyle = config.colors.text;
    ctx.font = '14px Trebuchet MS, sans-serif';
    ctx.fillText(state.hud.message || 'WASD/Arrows to move. Mouse to aim/click.', 24, height - 22);

    drawMinimap(state);
    ctx.restore();
  }

  function drawWorldBounds(state) {
    const c = cam();
    ctx.save();
    ctx.translate(-c.x, -c.y);
    ctx.strokeStyle = 'rgba(216,161,75,0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, state.world.width - 4, state.world.height - 4);
    ctx.restore();
  }

  return {
    render(state) {
      setCamera(state);
      ctx.clearRect(0, 0, width, height);
      drawGround(state);
      drawWorldBounds(state);

      const c = cam();
      ctx.save();
      ctx.translate(-c.x, -c.y);

      // draw world objects in rough y-order by type groups for readability (trees after stones/shrubs, player handled later)
      for (const node of state.resources.nodes) drawResourceNode(node);
      for (const stone of state.world.stones) drawStone(stone);
      for (const shrub of state.world.shrubs) drawShrub(shrub);

      // y-sort player and trees by base y for simple depth
      const actors = [
        ...state.world.trees.map((t) => ({ kind: 'tree', y: t.y + 12, t })),
        { kind: 'player', y: state.player.y, p: state.player },
      ].sort((a, b) => a.y - b.y);
      for (const a of actors) {
        if (a.kind === 'tree') drawTree(a.t);
        else drawPlayer(state);
      }

      ctx.restore();

      drawLabels(state);
      drawHud(state);
      drawMouseCursor(state);
    },
  };
}
