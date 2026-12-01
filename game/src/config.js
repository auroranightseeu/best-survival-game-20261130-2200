export const CONFIG = {
  title: 'Stillroot Vale',
  width: 960,
  height: 540,
  tileSize: 40,
  world: {
    width: 3200,
    height: 2200,
  },
  player: {
    speed: 200,
    radius: 14,
    maxHp: 100,
    maxHunger: 100,
    hungerDrainPerSecond: 0.45, // ~27 hunger / 60s, ~3.7 min to empty
    starvationDamagePerSecond: 2.5, // when hunger <= 0
    lowHungerThreshold: 20,
  },
  camera: {
    smoothing: 3.5,
  },
  dayNight: {
    dayLengthSeconds: 180, // 65% day, 10% dusk, 20% night, 5% dawn
  },
  inventory: {
    slots: 5,
  },
  gather: {
    radius: 70, // how close the Wanderer must stand to a node
    respawnSeconds: 25, // depleted node returns after this long
  },
  food: {
    berryHunger: 15, // hunger restored per Berry
  },
  build: {
    distance: 64, // placed this far in front of the Wanderer
  },
  threats: {
    maxEnemies: 2,
    spawnIntervalSeconds: 7,
    spawnDistanceMin: 260,
    spawnDistanceMax: 420,
    speed: 92,
    radius: 13,
    damage: 12,
    attackCooldownSeconds: 0.9,
    campfireFearRadius: 110,
  },
  colors: {
    ground: '#4a3d2c',
    groundLight: '#5b4a33',
    groundDark: '#3b3123',
    path: '#6a563c',
    grass: '#5f7042',
    grassDry: '#8a7a45',
    petrifiedTrunk: '#8d8778',
    petrifiedDark: '#5d5850',
    canopy: '#7d8a5f',
    stone: '#7b7469',
    stoneDark: '#565049',
    shrub: '#6d6437',
    pod: '#c9b26a',
    amber: '#d99a33',
    amberGlow: '#ffce6b',
    player: '#e7cf9a',
    playerCloak: '#b5764a',
    text: '#efe3cf',
    accent: '#d8a14b',
    danger: '#b44a6a',
    night: '#141a2e',
    hp: '#d95b5b',
    hpBg: '#4a2020',
    hunger: '#e0a040',
    hungerBg: '#4a3518',
  },
};