// Every name and text of the neon theme. The other themes have exactly the same keys.
import { art } from './art.js';

export const neon = {
  id: 'neon',
  name: 'Neon city',
  art,

  title: 'Halogen Row',
  intro: 'A machine called the Switchboard has locked down the district. Take it back, one block at a time.',

  // Own artwork: add a path to replace a drawing in this theme, for example
  // 'corridor-straight': 'assets/neon/tiles/corridor-straight.svg'. Ids are listed in ASSETS.md.
  images: {},

  explorers: {
    surveyor: {
      name: 'Breacher', color: '#ffe14d',
      abilities: [
        { name: 'Breach', text: 'Walks through walls between explored tiles.' },
        { name: 'Pick of two', text: 'Draws two tiles when exploring and places one.' },
      ],
    },
    gambler: {
      name: 'Cardsharp', color: '#ff5c7a',
      abilities: [
        { name: 'Redeal', text: 'May reroll both dice once per fight. The second roll counts.' },
        { name: 'Lucky double', text: 'A double gives +1.' },
      ],
    },
    diver: {
      name: 'Courier', color: '#3fd8ff',
      abilities: [
        { name: 'Slip past', text: 'May pass enemies without a fight.' },
        { name: 'Head start', text: 'Has five steps when starting on a clinic.' },
      ],
    },
    bellringer: {
      name: 'Broadcaster', color: '#8dff5a',
      abilities: [
        { name: 'Backup', text: '+1 against an enemy while another player is at most two tiles away.' },
        { name: 'Firewall', text: 'Immune to the virus.' },
      ],
    },
    stoker: {
      name: 'Overclocker', color: '#ff9a45',
      abilities: [
        { name: 'Overclock', text: 'May spend 1 health for +2, once per fight.' },
        { name: 'Cool down', text: 'Regains 1 health after a turn without a fight.' },
      ],
    },
    tinker: {
      name: 'Modder', color: '#c79aff',
      abilities: [
        { name: 'Extra port', text: 'Has a third tool slot.' },
        { name: 'Grenade hack', text: 'Can turn two shock grenades into a +1 tool.' },
      ],
    },
  },

  tokens: {
    'rust-moth': 'Ad Drone',
    'lens-crab': 'Camera Crawler',
    'ink-eel': 'Virus Worm',
    lockwarden: 'Door Bot',
    'brass-heron': 'Crane Walker',
    'tide-engine': 'Riot Tank',
    'drowned-astronomer': 'Rogue Banker',
    'great-orrery': 'The Switchboard',
    vault: 'locked safe',
  },

  items: {
    'tool-1': 'Stun baton +1', 'tool-2': 'Pulse cutter +2', 'tool-3': 'Rail hammer +3',
    flare: 'Shock grenade +1', blast: 'Plasma lance +2', key: 'Keycard', treasure: 'Credit chip', chart: 'Master disc',
  },
  itemHelp: {
    flare: 'use it after a roll, works once', blast: 'use it after a roll, works once', key: 'Opens one safe',
  },

  bags: { tiles: 'Tile bag', tokens: 'Token bag' },
  tiles: { corridor: 'Street', gate: 'Metro station', spring: 'Clinic', chamber: 'Room' },

  parts: { dice: 'Dice', tools: 'Tools', flares: 'Single use', stoke: 'Overclocked', double: 'Double', company: 'Backup' },

  say: {
    cast: 'Character', random: 'Random characters',
    enemyFound: 'Guards your new room. Nobody passes until it is beaten.',
    chestFound: 'Waits in your new room. A keycard opens it.',
    openChest: 'Open safe',
    craft: 'Turn 2 shock grenades into a tool',
    healEnd: 'Heal and end turn', byGate: 'Travel by metro',
    curse: 'Who gets the virus? They lose their abilities until they rest at a clinic.',
    cursedShort: 'Infected', noChests: 'Safes you crack are laid here',
    cursed: 'Infected: abilities are off until a clinic',
    chest: 'safe', chests: 'safes',
    goal: 'Have the most safes at the end. A credit chip from an enemy counts as a safe, and beating the Switchboard as 1.5.',
    ending: 'as soon as the Switchboard is beaten, or after the turn in which the last tile is laid. With equal safes, most health wins.',
    lastTurn: 'The last tile is laid. This is the final turn of the game.',
    endBoss: 'The Switchboard is beaten. That counts as 1.5 safes.',
    endTiles: 'The tiles ran out before the Switchboard went down.',
    fight: 'Dice, tools and single-use weapons must beat the strength. You choose after the roll whether to use up a single-use weapon. A tie costs nothing, a loss costs 1 health. Either way you step back.',
    ends: 'after a fight, opening a safe or taking an item. Ending on a clinic restores all health.',
    gates: 'Metro stations', gatesHelp: 'connect to each other for one step. At 0 health you miss a turn.',
  },

  // {p} is the player, {t} the token, {n} the total.
  log: {
    found: '{p} drew: {t}.',
    won: '{p} beat {t} with {n}.',
    tied: '{p} tied with {t} on {n} and stepped back.',
    lost: '{p} lost to {t} with {n}.',
    opened: '{p} cracked a safe.',
    usedGate: '{p} took the metro.',
    usedWall: '{p} walked through a wall.',
    crafted: '{p} built a +1 tool from two shock grenades.',
    gotStatic: '{p} caught the virus: no abilities until a clinic.',
    recovered: '{p} recovered at a clinic.',
    gotUp: '{p} missed a turn and got up with 1 health.',
  },
};
