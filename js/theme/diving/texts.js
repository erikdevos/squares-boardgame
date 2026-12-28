// Every name and text of the diving theme. The other themes have exactly the same keys.
import { art } from './art.js';

export const diving = {
  id: 'diving',
  name: 'Deep sea',
  art,

  title: 'Lanternfall',
  intro: 'The observatory sank a century ago. Its machines are still on duty.',

  // Own artwork: add a path to replace a drawing in this theme, for example
  // 'corridor-straight': 'assets/diving/tiles/corridor-straight.svg'. Ids are listed in ASSETS.md.
  images: {},

  explorers: {
    surveyor: {
      name: 'Surveyor', color: '#e0a63a',
      abilities: [
        { name: 'Wall walk', text: 'Walks through walls between explored tiles.' },
        { name: 'Pick of two', text: 'Draws two tiles when exploring and places one.' },
      ],
    },
    gambler: {
      name: 'Gambler', color: '#d9583f',
      abilities: [
        { name: 'Second chance', text: 'May reroll both dice once per fight. The second roll counts.' },
        { name: 'Lucky double', text: 'A double gives +1.' },
      ],
    },
    diver: {
      name: 'Diver', color: '#3f9fc4',
      abilities: [
        { name: 'Slip past', text: 'May pass enemies without a fight.' },
        { name: 'Head start', text: 'Has five steps when starting on a healing spot.' },
      ],
    },
    bellringer: {
      name: 'Bellringer', color: '#8fb14a',
      abilities: [
        { name: 'In company', text: '+1 against an enemy while another player is at most two tiles away.' },
        { name: 'Clear head', text: 'Immune to the curse.' },
      ],
    },
    stoker: {
      name: 'Stoker', color: '#ef8354',
      abilities: [
        { name: 'Burn bright', text: 'May spend 1 health for +2, once per fight.' },
        { name: 'Catch breath', text: 'Regains 1 health after a turn without a fight.' },
      ],
    },
    tinker: {
      name: 'Tinker', color: '#b58bc9',
      abilities: [
        { name: 'Third tool', text: 'Has a third tool slot.' },
        { name: 'Flare tool', text: 'Can turn two flares into a +1 tool.' },
      ],
    },
  },

  tokens: {
    'rust-moth': 'Rust Moth',
    'lens-crab': 'Lens Crab',
    'ink-eel': 'Ink Eel',
    lockwarden: 'Lockwarden',
    'brass-heron': 'Brass Heron',
    'tide-engine': 'Tide Engine',
    'drowned-astronomer': 'Drowned Astronomer',
    'great-orrery': 'The Great Orrery',
    vault: 'locked chest',
  },

  items: {
    'tool-1': 'Spanner +1', 'tool-2': 'Boat hook +2', 'tool-3': 'Drill +3',
    flare: 'Flare +1', blast: 'Harpoon +2', key: 'Key', treasure: 'Treasure', chart: 'Star chart',
  },
  itemHelp: {
    flare: 'use it after a roll, works once', blast: 'use it after a roll, works once', key: 'Opens one chest',
  },

  bags: { tiles: 'Tile bag', tokens: 'Token bag' },
  tiles: { corridor: 'Corridor', gate: 'Gate', spring: 'Healing spot', chamber: 'Room' },

  parts: { dice: 'Dice', tools: 'Tools', flares: 'Single use', stoke: 'Stoked', double: 'Double', company: 'Company' },

  say: {
    cast: 'Explorer', random: 'Random explorers',
    enemyFound: 'Guards your new room. Nobody passes until it is beaten.',
    chestFound: 'Waits in your new room. A key opens it.',
    openChest: 'Open chest',
    craft: 'Turn 2 flares into a tool',
    healEnd: 'Heal and end turn', byGate: 'Travel by gate',
    curse: 'Who gets the curse? They lose their abilities until they rest at a healing spot.',
    cursedShort: 'Cursed', noChests: 'Chests you win are laid here',
    cursed: 'Cursed: abilities are off until a healing spot',
    chest: 'chest', chests: 'chests',
    goal: 'Have the most chests at the end. Treasure from an enemy counts as a chest, and beating the Great Orrery as 1.5.',
    ending: 'as soon as the Great Orrery is beaten, or after the turn in which the last tile is laid. With equal chests, most health wins.',
    lastTurn: 'The last tile is laid. This is the final turn of the game.',
    endBoss: 'The Great Orrery is beaten. That counts as 1.5 chests.',
    endTiles: 'The tiles ran out before the Great Orrery fell.',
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
    crafted: '{p} built a +1 tool from two flares.',
    gotStatic: '{p} is cursed: no abilities until a healing spot.',
    recovered: '{p} recovered at a healing spot.',
    gotUp: '{p} missed a turn and got up with 1 health.',
  },
};
