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
    ground: '#5c4c37',
    groundLight: '#6f5b40',
    groundDark: '#483c2b',
    path: '#7d6749',
    grass: '#77875a',
    grassDry: '#a4905a',
    petrifiedTrunk: '#a29b8b',
    petrifiedDark: '#6f6a60',
    canopy: '#93a173',
    stone: '#8f8779',
    stoneDark: '#655e54',
    shrub: '#7f7443',
    pod: '#dcc47a',
    amber: '#e8ab3d',
    amberGlow: '#ffd77f',
    player: '#f2dcaa',
    playerCloak: '#c8834f',
    text: '#efe3cf',
    accent: '#d8a14b',
    danger: '#b44a6a',
    night: '#141a2e',
    hp: '#e26060',
    hpBg: '#4a2020',
    hunger: '#eba945',
    hungerBg: '#4a3518',
  },
};