import { CONFIG } from './config.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { createPlayer } from './player.js';
import { createDayNight } from './dayNight.js';
import { createResources } from './resources.js';
import { createInventory } from './inventory.js';
import { createCrafting } from './crafting.js';
import { createThreats } from './threats.js';
import { createHud } from './hud.js';
import { createRenderer } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

if (!canvas || !ctx) {
  throw new Error('Stillroot Vale: canvas #game not found or 2D context unavailable.');
}

const input = createInput(canvas);
const world = createWorld(CONFIG);
const player = createPlayer(CONFIG, world);
const dayNight = createDayNight(CONFIG);
const inventory = createInventory(CONFIG);
const resources = createResources(CONFIG, world);
const crafting = createCrafting(CONFIG);
const threats = createThreats(CONFIG);
const hud = createHud(CONFIG);
const renderer = createRenderer(ctx, CONFIG);

const state = {
  config: CONFIG,
  canvas,
  input,
  world,
  player,
  dayNight,
  inventory,
  resources,
  crafting,
  threats,
  hud,
  time: 0,
  dt: 0,
  running: true,
  message: 'E gather | C campfire | F fence | T torch | B berry | Q eat berry',
};

// T2: seed inventory so the HUD shows readable filled slots immediately.
inventory.add('sap', 2, { icon: 'S', label: 'Amber Sap' });
inventory.add('stone', 1, { icon: 'R', label: 'Stone' });

let last = performance.now();
let accumulator = 0;
const FIXED_DT = 1 / 60;

function update(dt) {
  state.dt = dt;
  state.time += dt;
  dayNight.update(dt, state);
  player.update(dt, state);
  resources.update(dt, state);
  threats.update(dt, state);
  crafting.update(dt, state);
  inventory.update(dt, state);
  hud.update(dt, state);
  world.updateCamera(player, dt);
}

function stepSimulation(dt) {
  update(dt);
  renderer.render(state);
}

function frame(now) {
  const frameDt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.running) {
    accumulator += frameDt;
    while (accumulator >= FIXED_DT) {
      update(FIXED_DT);
      accumulator -= FIXED_DT;
    }
    renderer.render(state);
  }
  requestAnimationFrame(frame);
}

// Exposed for automated smoke checks and screenshot setup. Not part of gameplay.
window.__stillroot = {
  state,
  config: CONFIG,
  world,
  player,
  input,
  inventory,
  dayNight,
  hud,
  resources,
  crafting,
  debug: {
    step(dt = 1 / 60) {
      stepSimulation(dt);
    },
    render() {
      renderer.render(state);
    },
  },
};

renderer.render(state);
requestAnimationFrame(frame);