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

    ctx.fillStyle = config.colors.ground;
    ctx.fillRect(0, 0, w.width, w.height);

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

    for (const p of w.pebbles) {
      if (p.x < c.x - 10 || p.x > c.x + width + 10 || p.y < c.y - 10 || p.y > c.y + height + 10) continue;
      ctx.fillStyle = 'rgba(110,100,85,0.45)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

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
    if (!node.active) {
      ctx.fillStyle = 'rgba(70,60,50,0.35)';
      ctx.beginPath(); ctx.arc(0, 0, node.radius * 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(239,227,207,0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(0, 0, node.radius * 0.7, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      return;
    }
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

  function drawPlacement(p, time) {
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.type === 'campfire') {
      // glow ground
      ctx.fillStyle = 'rgba(255,160,60,0.12)';
      ctx.beginPath(); ctx.arc(0, 0, p.glowRadius * 0.55, 0, Math.PI * 2); ctx.fill();
      // stones
      ctx.fillStyle = '#6b6358';
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 12, Math.sin(a) * 7 + 4, 4, 0, Math.PI * 2); ctx.fill();
      }
      // logs
      ctx.strokeStyle = '#5a3b22';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(10, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, 6); ctx.lineTo(-10, -2); ctx.stroke();
      // flame
      const flicker = Math.sin(time * 8 + p.x) * 2;
      ctx.fillStyle = '#ff7a2f';
      ctx.beginPath();
      ctx.moveTo(0, -20 + flicker);
      ctx.quadraticCurveTo(10, -6, 0, 8);
      ctx.quadraticCurveTo(-10, -6, 0, -20 + flicker);
      ctx.fill();
      ctx.fillStyle = '#ffd45e';
      ctx.beginPath();
      ctx.moveTo(0, -13 + flicker * 0.7);
      ctx.quadraticCurveTo(5, -4, 0, 5);
      ctx.quadraticCurveTo(-5, -4, 0, -13 + flicker * 0.7);
      ctx.fill();
    } else if (p.type === 'fence') {
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.beginPath(); ctx.ellipse(0, 14, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
      // posts
      ctx.strokeStyle = '#6a5337';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(-14, -18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(14, 12); ctx.lineTo(14, -18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -22); ctx.stroke();
      // rails
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#8b6a44';
      ctx.beginPath(); ctx.moveTo(-18, -8); ctx.lineTo(18, -10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-18, 2); ctx.lineTo(18, 0); ctx.stroke();
      // root wrap
      ctx.strokeStyle = '#7b8a4a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-16, -2); ctx.quadraticCurveTo(0, -14, 16, -4); ctx.stroke();
    }
    ctx.restore();
  }

  function drawFloatingTexts(state) {
    const c = cam();
    const all = [...(state.resources.floatingTexts || []), ...(state.crafting.floatingTexts || [])];
    ctx.save();
    // Rendered last, above the night cover and the hit flash, as a bright plaque carrying dark
    // text. Dark glyphs on the night terrain could not reach a readable ratio once the frame
    // is scaled to 768x480 (measured 1.03 for "-12 HP", 1.09 for "+1 Sap"), so the tag brings
    // its own light background instead of relying on the scene behind it.
    ctx.font = 'bold 24px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const t of all) {
      const sx = t.x - c.x;
      const sy = t.y - c.y;
      if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) continue;
      const alpha = Math.max(0, Math.min(1, t.ttl / t.maxTtl));
      ctx.globalAlpha = alpha;
      const tw = ctx.measureText(t.text).width;
      const pw = tw + 22;
      const ph = 30;
      ctx.fillStyle = t.plate || 'rgba(255, 244, 224, 0.97)';
      roundRect(sx - pw / 2, sy - ph / 2, pw, ph, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60, 34, 12, 0.55)';
      ctx.lineWidth = 1.5;
      roundRect(sx - pw / 2, sy - ph / 2, pw, ph, 7);
      ctx.stroke();
      ctx.fillStyle = t.ink || '#3d1c05';
      ctx.fillText(t.text, sx, sy + 1);
    }
    ctx.globalAlpha = 1;
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  function drawCampfireLights(state) {
    const c = cam();
    ctx.save();
    ctx.translate(-c.x, -c.y);
    for (const p of state.crafting.placements) {
      if (p.type !== 'campfire') continue;
      const g = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.glowRadius);
      g.addColorStop(0, 'rgba(255, 190, 90, 0.22)');
      g.addColorStop(0.5, 'rgba(255, 140, 50, 0.10)');
      g.addColorStop(1, 'rgba(255, 140, 50, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.glowRadius, 0, Math.PI * 2);
      ctx.fill();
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
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(8, 14, tree.radius * 1.15, tree.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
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
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = config.colors.petrifiedTrunk;
    const bx = tree.lean * 10;
    const by = -tree.height * 0.45;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - 18, by - 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 20, by - 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx, by + 12); ctx.lineTo(bx - 14, by - 2); ctx.stroke();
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
    const p = state.player;
    const bob = p.moving ? Math.sin(p.walkPhase) * 1.6 : 0;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = config.colors.playerCloak;
    ctx.beginPath();
    ctx.moveTo(-10, 10 + bob);
    ctx.lineTo(0, -12 + bob);
    ctx.lineTo(10, 10 + bob);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = config.colors.player;
    ctx.beginPath();
    ctx.arc(0, -11 + bob, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a3928';
    ctx.lineWidth = 1.5;
    ctx.stroke();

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

  // Rootwraith: tall violet root silhouette with amber eyes, deliberately unlike the warm-cloaked Wanderer.
  function drawEnemy(enemy, state) {
    const c = cam();
    const ex = enemy.x - c.x;
    const ey = enemy.y - c.y;
    if (ex < -80 || ex > width + 80 || ey < -80 || ey > height + 80) return;
    const t = state.time || 0;
    const pulse = Math.sin(t * 6 + enemy.x * 0.01) * 1.5;
    const feared = enemy.state === 'feared';

    ctx.save();
    ctx.translate(enemy.x, enemy.y);

    // Pale violet aura so the silhouette still separates from the dark ground at night.
    const aura = ctx.createRadialGradient(0, -4, 6, 0, -4, 44);
    aura.addColorStop(0, 'rgba(126, 92, 200, 0.34)');
    aura.addColorStop(0.55, 'rgba(96, 66, 165, 0.16)');
    aura.addColorStop(1, 'rgba(80, 50, 140, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, -4, 44, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = feared ? 'rgba(112, 92, 176, 0.95)' : '#6450b8';
    ctx.strokeStyle = feared ? '#c9b6f0' : '#ab99e8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -28 + pulse);
    ctx.quadraticCurveTo(16, -18, 14, -2);
    ctx.quadraticCurveTo(20, 8, 10, 14);
    ctx.lineTo(-10, 14);
    ctx.quadraticCurveTo(-20, 8, -14, -2);
    ctx.quadraticCurveTo(-16, -18, 0, -28 + pulse);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#a684d8';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, -4); ctx.quadraticCurveTo(-22, -2, -24, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -4); ctx.quadraticCurveTo(22, -2, 24, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, 10); ctx.quadraticCurveTo(-10, 20, -6, 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, 10); ctx.quadraticCurveTo(10, 20, 6, 24); ctx.stroke();

    ctx.fillStyle = '#ffc76b';
    ctx.shadowColor = '#ffb347';
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(-5, -10 + pulse * 0.4, 3.4, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, -10 + pulse * 0.4, 3.4, 4.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#2a1200';
    ctx.beginPath(); ctx.ellipse(-5, -9.5 + pulse * 0.4, 1.2, 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, -9.5 + pulse * 0.4, 1.2, 2, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = '#c987ab';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-4, -2 + pulse * 0.2); ctx.lineTo(4, -1 + pulse * 0.2); ctx.stroke();

    ctx.fillStyle = 'rgba(16, 9, 26, 0.86)';
    ctx.fillRect(-44, -52, 88, 20);
    ctx.fillStyle = '#e8d4ff';
    ctx.font = 'bold 14px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Rootwraith', 0, -38);

    ctx.restore();
  }

  function drawHitFlash(state) {
    if (!state.hitFlash || state.hitFlash <= 0) return;
    ctx.save();
    // Full-frame wash is safe again: the damage tag is painted after this, on its own plate.
    ctx.fillStyle = `rgba(200, 30, 50, ${Math.min(0.42, state.hitFlash * 1.1)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function drawGameOver(state) {
    if (!state.gameOver) return;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 6, 14, 0.78)';
    ctx.fillRect(0, 0, width, height);

    const panelW = 520;
    const panelH = 200;
    const px = (width - panelW) / 2;
    const py = (height - panelH) / 2;
    ctx.fillStyle = 'rgba(28, 14, 34, 0.94)';
    roundRect(px, py, panelW, panelH, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(180, 74, 106, 0.75)';
    ctx.lineWidth = 3;
    roundRect(px, py, panelW, panelH, 14);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2dcc4';
    ctx.font = 'bold 54px Trebuchet MS, sans-serif';
    ctx.fillText(state.hud.gameOverTitle || 'YOU DIED', width / 2, py + 84);

    ctx.fillStyle = '#e6c9a8';
    ctx.font = 'bold 20px Trebuchet MS, sans-serif';
    ctx.fillText(state.hud.gameOverSub || '', width / 2, py + 124);

    ctx.fillStyle = '#ffd45e';
    ctx.font = 'bold 22px Trebuchet MS, sans-serif';
    ctx.fillText('Press R to restart', width / 2, py + 168);
    ctx.restore();
  }

  function drawLabels(state) {
    const c = cam();
    ctx.save();
    ctx.font = '12px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    for (const node of state.resources.nodes) {
      const sx = node.x - c.x;
      const sy = node.y - c.y;
      if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) continue;
      if (!node.active) continue;
      const label = node.kind === 'sap' ? 'Amber Sap' : node.kind === 'stone' ? 'Stone' : 'Fiber Pod';
      ctx.fillStyle = 'rgba(20,16,14,0.45)';
      ctx.fillRect(sx - 34, sy - 30, 68, 16);
      ctx.fillStyle = node.kind === 'sap' ? '#ffd27d' : node.kind === 'stone' ? '#ddd2bf' : '#d6c677';
      ctx.fillText(label, sx, sy - 18);
    }
    ctx.restore();
  }

  function drawDayNightOverlay(state) {
    const dn = state.dayNight;
    if (dn.overlayAlpha <= 0) return;
    ctx.save();
    ctx.fillStyle = dn.overlayColor.replace(/[\d.]+\)$/, `${dn.overlayAlpha})`);
    ctx.fillRect(0, 0, width, height);
    // subtle warm moon/amber tint at night for readability
    if (dn.phase === 'night' || dn.phase === 'dusk') {
      const g = ctx.createRadialGradient(width * 0.78, height * 0.18, 20, width * 0.78, height * 0.18, 220);
      g.addColorStop(0, 'rgba(120, 140, 200, 0.12)');
      g.addColorStop(1, 'rgba(120, 140, 200, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }

  // The overlay darkens the whole frame, characters included. Re-adding a small additive
  // amount of each actor's own colours after the overlay keeps the Wanderer and the
  // Rootwraith legible at night without lifting the darkness of the terrain.
  function drawNightActorGlow(state) {
    const dn = state.dayNight;
    if (dn.overlayAlpha <= 0.15) return;
    const k = Math.min(1, dn.overlayAlpha / 0.62);
    const c = cam();
    const clipAt = (x, y, r, inner, outer, radius) => {
      const sx = x - c.x;
      const sy = y - c.y;
      if (sx < -r || sx > width + r || sy < -r || sy > height + r) return;
      const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, radius);
      g.addColorStop(0, inner);
      g.addColorStop(0.55, outer);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    clipAt(state.player.x, state.player.y - 4, 60, `rgba(120, 74, 36, ${0.55 * k})`, `rgba(90, 56, 28, ${0.2 * k})`, 52);
    clipAt(state.player.x, state.player.y - 14, 60, `rgba(150, 128, 86, ${0.5 * k})`, `rgba(120, 100, 66, ${0.18 * k})`, 34);
    ctx.restore();
  }

  // Rootwraiths are painted above the night cover so their violet body keeps its own
  // luminance and hue; below the cover they collapse toward the terrain (measured
  // blue-minus-red 15 and contrast 1.61 against the night ground).
  // drawEnemy translates to absolute world coordinates, so it needs the world translate
  // that the actor pass used to supply.
  function drawNightThreats(state) {
    const c = cam();
    ctx.save();
    ctx.translate(-c.x, -c.y);
    for (const e of (state.threats && state.threats.enemies) || []) drawEnemy(e, state);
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

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawBar(x, y, w, h, value, max, fg, bg, label) {
    const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
    // Label sits on its own solid band rather than on a translucent halo: the halo let the
    // terrain show through and only the glyph rise exceeded the 18px minimum at 1280x720.
    ctx.fillStyle = 'rgba(0,0,0,0.60)';
    roundRect(x - 4, y - 40, w + 8, h + 48, 7);
    ctx.fill();
    ctx.fillStyle = '#fff6e4';
    ctx.font = 'bold 24px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(label, x, y - 10);
    ctx.fillStyle = bg;
    roundRect(x, y, w, h, 6);
    ctx.fill();
    ctx.fillStyle = fg;
    roundRect(x, y, w * pct, h, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    roundRect(x, y, w, h, 6);
    ctx.stroke();
  }

  function drawDayIcon(x, y, phase, scale) {
    const k = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(k, k);
    if (phase === 'night') {
      ctx.fillStyle = '#e6ecff';
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#151d36';
      ctx.beginPath(); ctx.arc(5, -4, 12, 0, Math.PI * 2); ctx.fill();
    } else if (phase === 'dusk' || phase === 'dawn') {
      ctx.fillStyle = '#ffb25c';
      ctx.beginPath(); ctx.arc(0, 3, 12, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffcf8a';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-19, 3); ctx.lineTo(19, 3); ctx.stroke();
    } else {
      ctx.fillStyle = '#ffd45e';
      ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffe79a';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 17, Math.sin(a) * 17);
        ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawCraftingPanel(state) {
    // Kept off the screen centre: the camera holds the player at (480,270), so a
    // panel spanning the middle of the canvas would paint over the Wanderer.
    const x = 686;
    const y = 146;
    const w = 262;
    const recipes = state.crafting.recipes;
    const rowH = 50;
    const h = 46 + recipes.length * rowH;
    ctx.fillStyle = 'rgba(16,12,10,0.80)';
    roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(216,161,75,0.55)';
    ctx.lineWidth = 2;
    roundRect(x, y, w, h, 10);
    ctx.stroke();
    ctx.fillStyle = '#ffe4b0';
    ctx.font = 'bold 19px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('CRAFT (press key)', x + 16, y + 28);

    const colW = w - 26;
    for (let i = 0; i < recipes.length; i++) {
      const r = recipes[i];
      const rx = x + 14;
      const ry = y + 54 + i * rowH;
      const afford = state.crafting.canAfford(state.inventory, r.cost);
      ctx.fillStyle = afford.ok ? 'rgba(90,140,70,0.22)' : 'rgba(120,60,50,0.18)';
      roundRect(rx - 4, ry - 17, colW + 8, 40, 6);
      ctx.fill();
      ctx.fillStyle = afford.ok ? '#e6f5d4' : '#e2bcb2';
      ctx.font = 'bold 15px Trebuchet MS, sans-serif';
      ctx.fillText(`[${r.id[0].toUpperCase()}] ${r.name}`, rx, ry);
      ctx.fillStyle = afford.ok ? '#f4ead6' : '#d4b3a8';
      ctx.font = '12px Trebuchet MS, sans-serif';
      const costText = Object.entries(r.cost).map(([k, v]) => `${v} ${k}`).join(' + ');
      ctx.fillText(`${costText} — ${r.desc}`, rx, ry + 16);
    }
  }

  function drawHud(state) {
    const p = state.player;
    const dn = state.dayNight;
    const inv = state.inventory;

    ctx.save();
    // Main HUD panel
    ctx.fillStyle = 'rgba(16,12,10,0.80)';
    roundRect(12, 12, 566, 208, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(216,161,75,0.6)';
    ctx.lineWidth = 2;
    roundRect(12, 12, 566, 208, 10);
    ctx.stroke();

    // Title
    ctx.fillStyle = '#ffe4b0';
    ctx.font = 'bold 28px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Stillroot Vale', 26, 46);

    // Day/Night icon + label
    drawDayIcon(540, 38, dn.phase, 1.4);
    ctx.fillStyle = '#fff8ea';
    ctx.font = 'bold 27px Trebuchet MS, sans-serif';
    ctx.fillText(state.hud.dayLabel, 26, 82);

    // HP + Hunger bars (separate, labeled, large)
    drawBar(26, 132, 254, 34, p.hp, p.maxHp, config.colors.hp, config.colors.hpBg, state.hud.hpLabel);
    drawBar(300, 132, 254, 34, p.hunger, p.maxHunger, config.colors.hunger, config.colors.hungerBg, state.hud.hungerLabel);

    // Small phase text
    ctx.fillStyle = 'rgba(255,242,222,0.92)';
    ctx.font = 'bold 19px Trebuchet MS, sans-serif';
    ctx.fillText(`Phase: ${dn.phase.toUpperCase()}`, 26, 200);

    // Crafting panel (right side)
    drawCraftingPanel(state);

    // Inventory panel
    const invX = 12;
    const invY = height - 118;
    const invW = 470;
    const invH = 106;
    ctx.fillStyle = 'rgba(16,12,10,0.80)';
    roundRect(invX, invY, invW, invH, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(216,161,75,0.6)';
    ctx.lineWidth = 2;
    roundRect(invX, invY, invW, invH, 10);
    ctx.stroke();
    ctx.fillStyle = '#fff8ea';
    ctx.font = 'bold 26px Trebuchet MS, sans-serif';
    ctx.fillText('INVENTORY', invX + 16, invY + 30);
    ctx.fillStyle = 'rgba(255,242,222,0.85)';
    ctx.font = 'bold 17px Trebuchet MS, sans-serif';
    ctx.fillText('keys 1-5', invX + 16, invY + 58);

    const slotSize = 72;
    const gap = 11;
    const startX = invX + 128;
    const slotY = invY + 16;
    for (let i = 0; i < inv.slots.length; i++) {
      const slot = inv.slots[i];
      const x = startX + i * (slotSize + gap);
      const selected = i === inv.selected;
      ctx.fillStyle = selected ? 'rgba(216,161,75,0.30)' : 'rgba(255,255,255,0.07)';
      roundRect(x, slotY, slotSize, slotSize, 7);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffd45e' : 'rgba(239,227,207,0.45)';
      ctx.lineWidth = selected ? 4 : 1.5;
      roundRect(x, slotY, slotSize, slotSize, 7);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,242,222,0.85)';
      ctx.font = 'bold 15px Trebuchet MS, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(String(i + 1), x + 5, slotY + 17);

      if (slot.item) {
        ctx.fillStyle = itemColor(slot.item);
        roundRect(x + 18, slotY + 22, 36, 36, 5);
        ctx.fill();
        ctx.fillStyle = '#201810';
        ctx.font = 'bold 21px Trebuchet MS, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(itemIcon(slot.item), x + 36, slotY + 49);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#fff8ea';
        ctx.font = 'bold 21px Trebuchet MS, sans-serif';
        ctx.fillText(String(slot.count), x + slotSize - 6, slotY + slotSize - 6);
        ctx.textAlign = 'left';
      }
    }

    // Bottom message strip
    ctx.fillStyle = 'rgba(16,12,10,0.86)';
    roundRect(12, height - 158, width - 24, 36, 7);
    ctx.fill();
    ctx.fillStyle = '#fff8ea';
    ctx.font = 'bold 20px Trebuchet MS, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(state.hud.message || 'E gather | C campfire | F fence | T torch | B berry | Q eat', 22, height - 133);

    drawMinimap(state);
    ctx.restore();
  }

  function itemColor(item) {
    if (item === 'sap' || item === 'Amber Sap') return '#d99a33';
    if (item === 'stone' || item === 'Stone') return '#9a9386';
    if (item === 'fiber' || item === 'Fiber Pod') return '#9fa357';
    if (item === 'berry' || item === 'Berry') return '#c74b5d';
    return '#b8a07a';
  }
  function itemIcon(item) {
    if (item === 'sap' || item === 'Amber Sap') return 'S';
    if (item === 'stone' || item === 'Stone') return 'R';
    if (item === 'fiber' || item === 'Fiber Pod') return 'F';
    if (item === 'berry' || item === 'Berry') return 'B';
    return '?';
  }

  function drawMinimap(state) {
    const mmW = 170;
    const mmH = Math.round(mmW * (state.world.height / state.world.width));
    const x = width - mmW - 14;
    const y = 14;
    ctx.save();
    ctx.fillStyle = 'rgba(20,16,14,0.65)';
    roundRect(x, y, mmW, mmH, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(216,161,75,0.45)';
    ctx.strokeRect(x, y, mmW, mmH);
    const sx = mmW / state.world.width;
    const sy = mmH / state.world.height;
    ctx.fillStyle = '#d8a14b';
    ctx.fillRect(x + state.player.x * sx - 2, y + state.player.y * sy - 2, 4, 4);
    ctx.strokeStyle = 'rgba(239,227,207,0.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + state.world.camera.x * sx, y + state.world.camera.y * sy, width * sx, height * sy);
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

      for (const node of state.resources.nodes) drawResourceNode(node);
      for (const stone of state.world.stones) drawStone(stone);
      for (const shrub of state.world.shrubs) drawShrub(shrub);
      for (const p of state.crafting.placements) drawPlacement(p, state.time);

      const actors = [
        ...state.world.trees.map((t) => ({ kind: 'tree', y: t.y + 12, t })),
        { kind: 'player', y: state.player.y },
      ].sort((a, b) => a.y - b.y);
      for (const a of actors) {
        if (a.kind === 'tree') drawTree(a.t);
        else drawPlayer(state);
      }

      ctx.restore();

      drawLabels(state);
      drawDayNightOverlay(state);
      drawNightActorGlow(state);
      drawNightThreats(state);
      drawCampfireLights(state);
      drawHud(state);
      drawHitFlash(state);
      drawFloatingTexts(state);
      drawGameOver(state);
      drawMouseCursor(state);
    },
  };
}