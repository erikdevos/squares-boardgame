// Every name and text of the space station theme. The other themes have exactly the same keys.
import { art } from './art.js';

export const station = {
  id: 'station',
  name: 'Space station',
  art,

  title: 'Station Ombra',
  intro: 'A strange plant has grown through Station Ombra, and the lights are going out. Take the station back, hallway by hallway.',

  // Own artwork: add a path to replace a drawing in this theme, for example
  // 'corridor-straight': 'assets/station/tiles/corridor-straight.svg'. Ids are listed in ASSETS.md.
  images: {},

  explorers: {
    surveyor: {
      name: 'Navigator', color: '#6fb8f2',
      abilities: [
        { name: 'Phase step', text: 'Walks through walls between explored tiles.' },
        { name: 'Two courses', text: 'Draws two tiles when exploring and places one.' },
      ],
    },
    gambler: {
      name: 'Pilot', color: '#ff7a6b',
      abilities: [
        { name: 'Second approach', text: 'May reroll both dice once per fight. The second roll counts.' },
        { name: 'Twin engines', text: 'A double gives +1.' },
      ],
    },
    diver: {
      name: 'Scout', color: '#8fd67a',
      abilities: [
        { name: 'Slip past', text: 'May pass enemies without a fight.' },
        { name: 'Full tank', text: 'Has five steps when starting on a med bay.' },
      ],
    },
    bellringer: {
      name: 'Captain', color: '#f2c94f',
      abilities: [
        { name: 'Crew spirit', text: '+1 against an enemy while another player is at most two tiles away.' },
        { name: 'Sealed suit', text: 'Immune to the spores.' },
      ],
    },
    stoker: {
      name: 'Welder', color: '#ffa05c',
      abilities: [
        { name: 'Burn hot', text: 'May spend 1 health for +2, once per fight.' },
        { name: 'Cool down', text: 'Regains 1 health after a turn without a fight.' },
      ],
    },
    tinker: {
      name: 'Mechanic', color: '#c3a4f5',
      abilities: [
        { name: 'Tool belt', text: 'Has a third tool slot.' },
        { name: 'Spare parts', text: 'Can turn two flash charges into a +1 tool.' },
      ],
    },
  },

  tokens: {
    'rust-moth': 'Spore Puff',
    'lens-crab': 'Hull Tick',
    'ink-eel': 'Spore Vine',
    lockwarden: 'Airlock Drone',
    'brass-heron': 'Loader Bot',
    'tide-engine': 'Reactor Brute',
    'drowned-astronomer': 'Star Smuggler',
    'great-orrery': 'The Hollow Bloom',
    vault: 'locked crate',
  },

  items: {
    'tool-1': 'Wrench +1', 'tool-2': 'Arc cutter +2', 'tool-3': 'Magnet maul +3',
    flare: 'Flash charge +1', blast: 'Hull rocket +2', key: 'Access card', treasure: 'Moon crystal', chart: 'Heart of the Bloom',
  },
  itemHelp: {
    flare: 'use it after a roll, works once', blast: 'use it after a roll, works once', key: 'Opens one crate',
  },

  bags: { tiles: 'Tile case', tokens: 'Token case' },
  tiles: { corridor: 'Hallway', gate: 'Airlock', spring: 'Med bay', chamber: 'Room' },

  parts: { dice: 'Dice', tools: 'Tools', flares: 'Single use', stoke: 'Burn hot', double: 'Double', company: 'Crew nearby' },

  say: {
    cast: 'Crew member', random: 'Random crew',
    enemyFound: 'Guards your new room. Nobody passes until it is beaten.',
    chestFound: 'Waits in your new room. An access card opens it.',
    openChest: 'Open crate',
    craft: 'Turn 2 flash charges into a tool',
    healEnd: 'Heal and end turn', byGate: 'Travel by airlock',
    curse: 'Who breathes in the spores? They lose their abilities until they rest at a med bay.',
    cursedShort: 'Spores', noChests: 'Crates you open are laid here',
    cursed: 'Spores: abilities are off until a med bay',
    chest: 'crate', chests: 'crates',
    goal: 'Have the most crates at the end. A moon crystal from an enemy counts as a crate, and beating the Hollow Bloom as 1.5.',
    ending: 'as soon as the Hollow Bloom is beaten, or after the turn in which the last tile is laid. With equal crates, most health wins.',
    lastTurn: 'The last tile is laid. This is the final turn of the game.',
    endBoss: 'The Hollow Bloom is beaten. That counts as 1.5 crates.',
    endTiles: 'The tiles ran out before the Hollow Bloom wilted.',
    fight: 'Dice, tools and single-use weapons must beat the strength. You choose after the roll whether to use up a single-use weapon. A tie costs nothing, a loss costs 1 health. Either way you step back.',
    ends: 'after a fight, opening a crate or taking an item. Ending on a med bay restores all health.',
    gates: 'Airlocks', gatesHelp: 'connect to each other for one step. At 0 health you miss a turn.',
  },

  // {p} is the player, {t} the token, {n} the total.
  log: {
    found: '{p} drew: {t}.',
    won: '{p} beat {t} with {n}.',
    tied: '{p} tied with {t} on {n} and stepped back.',
    lost: '{p} lost to {t} with {n}.',
    opened: '{p} opened a crate.',
    usedGate: '{p} went through an airlock.',
    usedWall: '{p} walked through a wall.',
    crafted: '{p} built a +1 tool from two flash charges.',
    gotStatic: '{p} breathed in spores: no abilities until a med bay.',
    recovered: '{p} recovered at a med bay.',
    gotUp: '{p} missed a turn and got up with 1 health.',
  },
};
