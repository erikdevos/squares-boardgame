// Every text of the dev theme: plain words for what things are. The other themes have the same keys.
import { art } from './art.js';
import { ENEMY_NAMES } from './labels.js';

export const dev = {
  id: 'dev',
  name: 'Dev (plain)',
  art,

  title: 'Dev mode',
  intro: 'Plain shapes and labels, to test the game itself without a theme.',

  // Own artwork: add a path to replace a drawing in this theme, for example
  // 'corridor-straight': 'assets/dev/tiles/corridor-straight.svg'. Ids are listed in ASSETS.md.
  images: {},

  explorers: {
    surveyor: {
      name: 'Character A', color: '#8fb0d9',
      abilities: [
        { name: 'Walk through walls', text: 'Walks through walls between explored tiles.' },
        { name: 'Choose from two', text: 'Draws two tiles when exploring and places one.' },
      ],
    },
    gambler: {
      name: 'Character B', color: '#d99a94',
      abilities: [
        { name: 'Reroll', text: 'May reroll both dice once per fight. The second roll counts.' },
        { name: 'Double bonus', text: 'A double gives +1.' },
      ],
    },
    diver: {
      name: 'Character C', color: '#9cc29a',
      abilities: [
        { name: 'Pass enemies', text: 'May pass enemies without a fight.' },
        { name: 'Fifth step', text: 'Has five steps when starting on a healing spot.' },
      ],
    },
    bellringer: {
      name: 'Character D', color: '#d6c583',
      abilities: [
        { name: 'Nearby bonus', text: '+1 against an enemy while another player is at most two tiles away.' },
        { name: 'Curse-proof', text: 'Immune to the curse.' },
      ],
    },
    stoker: {
      name: 'Character E', color: '#d9a878',
      abilities: [
        { name: 'Health for bonus', text: 'May spend 1 health for +2, once per fight.' },
        { name: 'Self-heal', text: 'Regains 1 health after a turn without a fight.' },
      ],
    },
    tinker: {
      name: 'Character F', color: '#b9a3d4',
      abilities: [
        { name: 'Third tool', text: 'Has a third tool slot.' },
        { name: 'Make a tool', text: 'Can turn two light single-use weapons into a +1 tool.' },
      ],
    },
  },

  tokens: { ...ENEMY_NAMES, vault: 'locked chest' },

  items: {
    'tool-1': 'Tool +1', 'tool-2': 'Tool +2', 'tool-3': 'Tool +3',
    flare: 'Single use +1', blast: 'Single use +2', key: 'Key', treasure: 'Loot chest', chart: 'Boss reward',
  },
  itemHelp: {
    flare: 'use it after a roll, works once', blast: 'use it after a roll, works once', key: 'Opens one chest',
  },

  bags: { tiles: 'Tile bag', tokens: 'Token bag' },
  tiles: { corridor: 'Corridor', gate: 'Gate', spring: 'Healing spot', chamber: 'Room' },

  parts: { dice: 'Dice', tools: 'Tools', flares: 'Single use', stoke: 'Health spent', double: 'Double', company: 'Player nearby' },

  say: {
    cast: 'Character', random: 'Random characters',
    enemyFound: 'Guards your new room. Nobody passes until it is beaten.',
    chestFound: 'Waits in your new room. A key opens it.',
    openChest: 'Open chest',
    craft: 'Turn 2 light single-use weapons into a tool',
    healEnd: 'Heal and end turn', byGate: 'Travel by gate',
    curse: 'Who gets the curse? They lose their abilities until they rest at a healing spot.',
    cursedShort: 'Cursed', noChests: 'Chests you win are laid here',
    cursed: 'Cursed: abilities are off until a healing spot',
    chest: 'chest', chests: 'chests',
    goal: 'Have the most chests at the end. A loot chest from an enemy counts as a chest, and beating the final boss as 1.5.',
    ending: 'as soon as the final boss is beaten, or after the turn in which the last tile is laid. With equal chests, most health wins.',
    lastTurn: 'The last tile is laid. This is the final turn of the game.',
    endBoss: 'The final boss is beaten. That counts as 1.5 chests.',
    endTiles: 'The tiles ran out before the final boss fell.',
    fight: 'Dice, tools and single-use weapons must beat the strength. You choose after the roll whether to use up a single-use weapon. A tie costs nothing, a loss costs 1 health. Either way you step back.',
    ends: 'after a fight, opening a chest or taking an item. Ending on a healing spot restores all health.',
    gates: 'Gates', gatesHelp: 'connect to each other for one step. At 0 health you miss a turn.',
  },

  // {p} is the player, {t} the token, {n} the total.
  log: {
    found: '{p} drew: {t}.',
    won: '{p} beat {t} with {n}.',
    tied: '{p} tied with {t} on {n} and stepped back.',
    lost: '{p} lost to {t} with {n}.',
    opened: '{p} opened a chest.',
    usedGate: '{p} travelled by gate.',
    usedWall: '{p} walked through a wall.',
    crafted: '{p} built a +1 tool from two light single-use weapons.',
    gotStatic: '{p} is cursed: no abilities until a healing spot.',
    recovered: '{p} recovered at a healing spot.',
    gotUp: '{p} missed a turn and got up with 1 health.',
  },
};
