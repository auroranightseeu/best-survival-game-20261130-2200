export function createRenderer(ctx, config) {
  function drawBackground(state) {
    const { width, height } = config;
    const isNight = state.dayNight.isNight();
    ctx.fillStyle = isNight ? '#1f2435' : '#6d8b52';
    ctx.fillRect(0, 0, width, height);

    // Simple ground grid for skeleton readability.
    ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.04)' : 'rgba(40,30,20,0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += config.tileSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += config.tileSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // World bounds hint centered on camera.
    const cam = camera(state);
    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    ctx.strokeStyle = 'rgba(216,161,75,0.35)';
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, state.world.width, state.world.height);
    ctx.fillStyle = isNight ? '#2f3542' : '#756247';
    for (let x = 0; x < state.world.width; x += config.tileSize) {
      for (let y = 0; y < state.world.height; y += config.tileSize) {
        if (((x / config.tileSize) + (y / config.tileSize)) % 2 === 0) {
          ctx.fillStyle = isNight ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.03)';
          ctx.fillRect(x, y, config.tileSize, config.tileSize);
        }
      }
    }
    ctx.restore();
  }

  function camera(state) {
    return {
      x: Math.max(0, Math.min(state.world.width - config.width, state.player.x - config.width / 2)),
      y: Math.max(0, Math.min(state.world.height - config.height, state.player.y - config.height / 2)),
    };
  }

  function drawPlayer(state) {
    const cam = camera(state);
    const px = state.player.x - cam.x;
    const py = state.player.y - cam.y;
    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = config.colors.player;
    ctx.beginPath();
    ctx.arc(0, 0, state.player.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3b2f24';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#3b2f24';
    ctx.fillRect(-4, -4, 3, 3);
    ctx.fillRect(1, -4, 3, 3);
    ctx.restore();
  }

  function drawHud(state) {
    const { width } = config;
    ctx.save();
    ctx.fillStyle = 'rgba(20,16,14,0.55)';
    ctx.fillRect(12, 12, 420, 94);
    ctx.strokeStyle = 'rgba(216,161,75,0.35)';
    ctx.strokeRect(12, 12, 420, 94);

    ctx.fillStyle = config.colors.text;
    ctx.font = '16px Trebuchet MS, sans-serif';
    ctx.fillText('Stillroot Vale — T0 Skeleton', 24, 34);
    ctx.font = '14px Trebuchet MS, sans-serif';
    ctx.fillText(`Phase: ${state.dayNight.label()}`, 24, 56);
    ctx.fillText(`HP: ${Math.round(state.player.hp)}/${state.player.maxHp}`, 24, 76);
    ctx.fillText(`Hunger: ${Math.round(state.player.hunger)}/${state.player.maxHunger}`, 180, 76);
    ctx.fillText(`Pos: ${Math.round(state.player.x)}, ${Math.round(state.player.y)}`, 24, 96);

    ctx.fillStyle = 'rgba(20,16,14,0.55)';
    ctx.fillRect(width - 332, 12, 320, 52);
    ctx.strokeStyle = 'rgba(216,161,75,0.35)';
    ctx.strokeRect(width - 332, 12, 320, 52);
    ctx.fillStyle = config.colors.text;
    ctx.fillText('Inventory (5 slots) — stub', width - 320, 34);
    for (let i = 0; i < 5; i++) {
      ctx.strokeStyle = 'rgba(239,227,207,0.35)';
      ctx.strokeRect(width - 320 + i * 60, 42, 44, 14);
    }

    ctx.fillStyle = 'rgba(20,16,14,0.6)';
    ctx.fillRect(12, config.height - 40, config.width - 24, 28);
    ctx.fillStyle = config.colors.text;
    ctx.font = '14px Trebuchet MS, sans-serif';
    ctx.fillText(state.hud.message || 'WASD/Arrows to move. T0 skeleton ready.', 24, config.height - 21);
    ctx.restore();
  }

  return {
    render(state) {
      ctx.clearRect(0, 0, config.width, config.height);
      drawBackground(state);
      drawPlayer(state);
      drawHud(state);
    },
  };
}
