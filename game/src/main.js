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
  message: 'T0 skeleton: Stillroot Vale world initialized.',
};

let last = performance.now();

function update(dt) {
  state.dt = dt;
  state.time += dt;
  dayNight.update(dt, state);
  player.update(dt, state);
  resources.update(dt, state);
  threats.update(dt, state);
  crafting.update(dt, state);
  hud.update(dt, state);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.running) {
    update(dt);
    renderer.render(state);
  }
  requestAnimationFrame(frame);
}

renderer.render(state);
requestAnimationFrame(frame);
