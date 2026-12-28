// Every name and text of the Egyptian tomb theme. The other themes have exactly the same keys.
import { art } from './art.js';

export const tomb = {
  id: 'tomb',
  name: 'Egyptian tomb',
  art,

  title: 'Tomb of the Silent Sun',
  intro: 'The sand has uncovered a door nobody was meant to open. Inside, the Sunless Pharaoh is awake again. Explore the tomb, room by room.',

  // Own artwork: add a path to replace a drawing in this theme, for example
  // 'corridor-straight': 'assets/tomb/tiles/corridor-straight.svg'. Ids are listed in ASSETS.md.
  images: {},

  explorers: {
    surveyor: {
      name: 'Oracle', color: '#5fc0c9',
      abilities: [
        { name: 'Spirit walk', text: 'Walks through walls between explored tiles.' },
        { name: 'Two visions', text: 'Draws two tiles when exploring and places one.' },
      ],
    },
    gambler: {
      name: 'Relic Hunter', color: '#e8795a',
      abilities: [
        { name: 'Second try', text: 'May reroll both dice once per fight. The second roll counts.' },
        { name: 'Lucky charm', text: 'A double gives +1.' },
      ],
    },
    diver: {
      name: 'Tomb Thief', color: '#b79ae0',
      abilities: [
        { name: 'Silent feet', text: 'May pass enemies without a fight.' },
        { name: 'Fresh water', text: 'Has five steps when starting on an oasis.' },
      ],
    },
    bellringer: {
      name: 'Temple Guard', color: '#efc04c',
      abilities: [
        { name: 'Side by side', text: '+1 against an enemy while another player is at most two tiles away.' },
        { name: 'Blessed', text: 'Immune to the curse.' },
      ],
    },
    stoker: {
      name: 'Fire Dancer', color: '#f59a4a',
      abilities: [
        { name: 'Inner fire', text: 'May spend 1 health for +2, once per fight.' },
        { name: 'Slow breath', text: 'Regains 1 health after a turn without a fight.' },
      ],
    },
    tinker: {
      name: 'Stonemason', color: '#9dc06a',
      abilities: [
        { name: 'Strong back', text: 'Has a third weapon slot.' },
        { name: 'Reforge', text: 'Can turn two fire pots into a +1 weapon.' },
      ],
    },
  },

  tokens: {
    'rust-moth': 'Scarab',
    'lens-crab': 'Sand Scorpion',
    'ink-eel': 'Cursed Cobra',
    lockwarden: 'Jackal Statue',
    'brass-heron': 'Mummy',
    'tide-engine': 'Sand Golem',
    'drowned-astronomer': 'Grave Robber',
    'great-orrery': 'The Sunless Pharaoh',
    vault: 'locked chest',
  },

  items: {
    'tool-1': 'Bronze dagger +1', 'tool-2': 'Curved sword +2', 'tool-3': 'Sun mace +3',
    flare: 'Fire pot +1', blast: 'Sun spear +2', key: 'Tomb key', treasure: 'Golden scarab', chart: 'Crown of the sun',
  },
  itemHelp: {
    flare: 'use it after a roll, works once', blast: 'use it after a roll, works once', key: 'Opens one chest',
  },

  bags: { tiles: 'Tile jar', tokens: 'Token jar' },
  tiles: { corridor: 'Passage', gate: 'Secret stairs', spring: 'Oasis', chamber: 'Room' },

  parts: { dice: 'Dice', tools: 'Weapons', flares: 'Single use', stoke: 'Inner fire', double: 'Double', company: 'Side by side' },

  say: {
    cast: 'Hero', random: 'Random heroes',
    enemyFound: 'Guards your new room. Nobody passes until it is beaten.',
    chestFound: 'Waits in your new room. A tomb key opens it.',
    openChest: 'Open chest',
    craft: 'Turn 2 fire pots into a weapon',
    healEnd: 'Heal and end turn', byGate: 'Take the secret stairs',
    curse: 'Who gets the curse? They lose their abilities until they rest at an oasis.',
    cursedShort: 'Cursed', noChests: 'Chests you open are laid here',
    cursed: 'Cursed: abilities are off until an oasis',
    chest: 'chest', chests: 'chests',
    goal: 'Have the most chests at the end. A golden scarab from an enemy counts as a chest, and beating the Sunless Pharaoh as 1.5.',
    ending: 'as soon as the Sunless Pharaoh is beaten, or after the turn in which the last tile is laid. With equal chests, most health wins.',
    lastTurn: 'The last tile is laid. This is the final turn of the game.',
    endBoss: 'The Sunless Pharaoh is beaten. That counts as 1.5 chests.',
    endTiles: 'The tiles ran out before the Sunless Pharaoh fell.',
    fight: 'Dice, weapons and single-use weapons must beat the strength. You choose after the roll whether to use up a single-use weapon. A tie costs nothing, a loss costs 1 health. Either way you step back.',
    ends: 'after a fight, opening a chest or taking an item. Ending on an oasis restores all health.',
    gates: 'Secret stairs', gatesHelp: 'connect to each other for one step. At 0 health you miss a turn.',
  },

  // {p} is the player, {t} the token, {n} the total.
  log: {
    found: '{p} drew: {t}.',
    won: '{p} beat {t} with {n}.',
    tied: '{p} tied with {t} on {n} and stepped back.',
    lost: '{p} lost to {t} with {n}.',
    opened: '{p} opened a chest.',
    usedGate: '{p} took the secret stairs.',
    usedWall: '{p} walked through a wall.',
    crafted: '{p} made a +1 weapon from two fire pots.',
    gotStatic: '{p} is cursed: no abilities until an oasis.',
    recovered: '{p} recovered at an oasis.',
    gotUp: '{p} missed a turn and got up with 1 health.',
  },
};
