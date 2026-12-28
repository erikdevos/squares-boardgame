// Every name and text of the fantasy theme. The other themes have exactly the same keys.
import { art } from './art.js';

export const fantasy = {
  id: 'fantasy',
  name: 'Fantasy castle',
  art,

  title: 'Mosswall Castle',
  intro: 'The forest has swallowed Mosswall Castle, and the Bramble King sits on its throne. Take it back, room by room.',

  // Own artwork: add a path to replace a drawing in this theme, for example
  // 'corridor-straight': 'assets/fantasy/tiles/corridor-straight.svg'. Ids are listed in ASSETS.md.
  images: {},

  explorers: {
    surveyor: {
      name: 'Wizard', color: '#9db4f5',
      abilities: [
        { name: 'Stone to mist', text: 'Walks through walls between explored tiles.' },
        { name: 'Foresight', text: 'Draws two tiles when exploring and places one.' },
      ],
    },
    gambler: {
      name: 'Jester', color: '#f28480',
      abilities: [
        { name: 'One more trick', text: 'May reroll both dice once per fight. The second roll counts.' },
        { name: 'Twin luck', text: 'A double gives +1.' },
      ],
    },
    diver: {
      name: 'Ranger', color: '#94c96a',
      abilities: [
        { name: 'Light feet', text: 'May pass enemies without a fight.' },
        { name: 'Fresh water', text: 'Has five steps when starting on a healing well.' },
      ],
    },
    bellringer: {
      name: 'Knight', color: '#d3dae2',
      abilities: [
        { name: 'Side by side', text: '+1 against an enemy while another player is at most two tiles away.' },
        { name: 'Sworn oath', text: 'Immune to the curse.' },
      ],
    },
    stoker: {
      name: 'Berserker', color: '#f39a4e',
      abilities: [
        { name: 'Fury', text: 'May spend 1 health for +2, once per fight.' },
        { name: 'Thick skin', text: 'Regains 1 health after a turn without a fight.' },
      ],
    },
    tinker: {
      name: 'Blacksmith', color: '#62cabb',
      abilities: [
        { name: 'Wide belt', text: 'Has a third weapon slot.' },
        { name: 'Forge', text: 'Can turn two throwing knives into a +1 weapon.' },
      ],
    },
  },

  tokens: {
    'rust-moth': 'Goblin',
    'lens-crab': 'Grumpy Toadstool',
    'ink-eel': 'Bog Witch',
    lockwarden: 'Gargoyle',
    'brass-heron': 'Black Knight',
    'tide-engine': 'Cave Troll',
    'drowned-astronomer': 'Robber Baron',
    'great-orrery': 'The Bramble King',
    vault: 'locked chest',
  },

  items: {
    'tool-1': 'Short spear +1', 'tool-2': 'Longsword +2', 'tool-3': 'Morning star +3',
    flare: 'Throwing knife +1', blast: 'Ember axe +2', key: 'Key', treasure: 'Bag of gold', chart: 'Royal crown',
  },
  itemHelp: {
    flare: 'use it after a roll, works once', blast: 'use it after a roll, works once', key: 'Opens one chest',
  },

  bags: { tiles: 'Tile bag', tokens: 'Token bag' },
  tiles: { corridor: 'Corridor', gate: 'Secret stairs', spring: 'Healing well', chamber: 'Room' },

  parts: { dice: 'Dice', tools: 'Weapons', flares: 'Single use', stoke: 'Fury', double: 'Double', company: 'Side by side' },

  say: {
    cast: 'Hero', random: 'Random heroes',
    enemyFound: 'Guards your new room. Nobody passes until it is beaten.',
    chestFound: 'Waits in your new room. A key opens it.',
    openChest: 'Open chest',
    craft: 'Forge 2 throwing knives into a weapon',
    healEnd: 'Heal and end turn', byGate: 'Take the secret stairs',
    curse: 'Who gets the curse? They lose their abilities until they rest at a healing well.',
    cursedShort: 'Cursed', noChests: 'Chests you win are laid here',
    cursed: 'Cursed: abilities are off until a healing well',
    chest: 'chest', chests: 'chests',
    goal: 'Have the most chests at the end. A bag of gold from an enemy counts as a chest, and beating the Bramble King as 1.5.',
    ending: 'as soon as the Bramble King is beaten, or after the turn in which the last tile is laid. With equal chests, most health wins.',
    lastTurn: 'The last tile is laid. This is the final turn of the game.',
    endBoss: 'The Bramble King is beaten. That counts as 1.5 chests.',
    endTiles: 'The tiles ran out before the Bramble King fell.',
    fight: 'Dice and weapons must beat the strength. You choose after the roll whether to use up a single-use weapon. A tie costs nothing, a loss costs 1 health. Either way you step back.',
    ends: 'after a fight, opening a chest or taking an item. Ending on a healing well restores all health.',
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
    crafted: '{p} forged a +1 weapon from two throwing knives.',
    gotStatic: '{p} is cursed: no abilities until a healing well.',
    recovered: '{p} recovered at a healing well.',
    gotUp: '{p} missed a turn and got up with 1 health.',
  },
};
