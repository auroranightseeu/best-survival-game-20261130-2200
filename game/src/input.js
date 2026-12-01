export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set(); // edge-triggered: consumed once per keydown
  const mouse = {
    x: 0,
    y: 0,
    down: false,
    clicked: false,
    insideCanvas: false,
  };

  // lastClick is a screen-space snapshot: gameplay code converts it to world-space with the camera.
  const lastClick = { screenX: 0, screenY: 0, at: 0 };

  const toScreen = (e) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => {
    keys.delete(e.key.toLowerCase());
  });

  canvas.addEventListener('mousemove', (e) => {
    const pos = toScreen(e);
    mouse.x = pos.x;
    mouse.y = pos.y;
    mouse.insideCanvas = true;
  });
  canvas.addEventListener('mouseenter', () => {
    mouse.insideCanvas = true;
  });
  canvas.addEventListener('mouseleave', () => {
    mouse.insideCanvas = false;
  });
  canvas.addEventListener('mousedown', (e) => {
    const pos = toScreen(e);
    mouse.x = pos.x;
    mouse.y = pos.y;
    mouse.down = true;
    mouse.clicked = true;
    mouse.insideCanvas = true;
    lastClick.screenX = pos.x;
    lastClick.screenY = pos.y;
    lastClick.at = performance.now();
  });
  window.addEventListener('mouseup', () => {
    mouse.down = false;
  });

  return {
    keys,
    mouse,
    lastClick,
    axis() {
      let x = 0;
      let y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      if (x !== 0 && y !== 0) {
        const inv = 1 / Math.sqrt(2);
        x *= inv;
        y *= inv;
      }
      return { x, y };
    },
    consumeClick() {
      const was = mouse.clicked;
      mouse.clicked = false;
      return was;
    },
    wasPressed(key) {
      const k = key.toLowerCase();
      if (!pressed.has(k)) return false;
      pressed.delete(k);
      return true;
    },
    // Exposed for deterministic smoke checks: tests can inject keys without firing browser events.
    setKey(key, isDown) {
      const k = key.toLowerCase();
      if (isDown) {
        if (!keys.has(k)) pressed.add(k);
        keys.add(k);
      } else {
        keys.delete(k);
      }
    },
  };
}
