// Numbers and counts only. Names and pictures live in js/theme/.

export const RULES = {
  minPlayers: 2,
  maxPlayers: 4,
  steps: 4,
  // free: each turn starts with drawing a tile, which goes anywhere it connects.
  // walk: a tile is drawn when an explorer steps through an open exit, and is laid right there.
  tileLaying: 'free',
  health: 5,
  toolSlots: 2,
  chargeSlots: 3, // single-use weapons
  keySlots: 1,
};

// shape: straight | corner | t | cross. kind: corridor | gate | spring | chamber
export const START_TILE = { shape: 'cross', kind: 'spring' };

export const TILE_DECK = [
  { shape: 'straight', kind: 'corridor', count: 6 },
  { shape: 'corner', kind: 'corridor', count: 6 },
  { shape: 't', kind: 'corridor', count: 6 },
  { shape: 'cross', kind: 'corridor', count: 4 },
  { shape: 'straight', kind: 'gate', count: 4 },
  { shape: 't', kind: 'spring', count: 4 },
  { shape: 'straight', kind: 'chamber', count: 9 },
  { shape: 'corner', kind: 'chamber', count: 8 },
  { shape: 't', kind: 'chamber', count: 18 },
  { shape: 'cross', kind: 'chamber', count: 12 },
];

// Weapons you may add to a fight after the roll. Each works once and is then gone.
export const SINGLE_USE = { flare: 1, blast: 2 };

export const GUARDIANS = {
  'rust-moth': { strength: 5, count: 8, loot: { type: 'tool', value: 1 } },
  'lens-crab': { strength: 6, count: 10, loot: { type: 'flare' } },
  lockwarden: { strength: 7, count: 8, loot: { type: 'key' } }, // a few more keys than chests: some stay out of reach
  'ink-eel': { strength: 8, count: 5, loot: { type: 'blast' }, givesStatic: true },
  'brass-heron': { strength: 9, count: 6, loot: { type: 'tool', value: 2 } },
  'tide-engine': { strength: 10, count: 2, loot: { type: 'tool', value: 3 } },
  'drowned-astronomer': { strength: 11, count: 1, loot: { type: 'treasure' } },
  // Two dice give 12 at most: without weapons the boss cannot be beaten, however early it shows up.
  'great-orrery': { strength: 15, count: 1, loot: { type: 'chart' }, boss: true },
};

// Rare on purpose: the best player should end on 3 or 4 chests, and only rarely on 5.
export const VAULT_COUNT = 6;
// What counts at the end. The boss is worth 1.5 chests, so beating it never causes a tie.
export const POINTS = { treasure: 1, chart: 1.5 };

export const EXPLORERS = ['surveyor', 'gambler', 'diver', 'bellringer', 'stoker', 'tinker'];
