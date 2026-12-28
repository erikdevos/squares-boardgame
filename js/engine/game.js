// The rules. apply(state, action) returns a new state and never touches the screen.
import {
  RULES, START_TILE, TILE_DECK, GUARDIANS, VAULT_COUNT, POINTS, EXPLORERS, SINGLE_USE,
} from '../data/rules.js';
import { shuffle, randomInt, rollDie } from './random.js';
import {
  key, opposite, hasExit, tileAt, neighbours, rotationsFor, spotsFor, countOpenExits,
} from './board.js';

// ---------- setup ----------

export function createGame({ players, seed = Date.now(), mode = RULES.tileLaying }) {
  if (players.length < RULES.minPlayers || players.length > RULES.maxPlayers) {
    throw new Error(`Needs ${RULES.minPlayers} to ${RULES.maxPlayers} players`);
  }
  const chosen = players.map((p) => p.explorer);
  if (new Set(chosen).size !== chosen.length || chosen.some((e) => !EXPLORERS.includes(e))) {
    throw new Error('Every player needs a different explorer');
  }
  const state = {
    rng: seed | 0,
    mode, // free | walk, see RULES.tileLaying
    round: 1,
    phase: 'move', // draw | place | move | fight | loot | static | over
    pending: null,
    current: 0,
    steps: 0,
    fought: false,
    staticOn: null, // index of the player who has Static
    players: players.map((p) => ({
      name: p.name,
      explorer: p.explorer,
      bot: Boolean(p.bot), // played by the computer, see bot.js
      x: 0,
      y: 0,
      trail: [[0, 0]], // where this player walked, used to step back after a fight
      health: RULES.health,
      tools: [],
      charges: [],
      keys: 0,
      treasure: 0,
      chart: 0,
    })),
    tiles: { '0,0': { ...START_TILE, x: 0, y: 0, rot: 0, guardian: null, vault: false, items: [] } },
    deck: [],
    bag: [],
    log: [],
    ranking: null,
    ending: null, // boss | tiles
  };
  for (const { shape, kind, count } of TILE_DECK) {
    for (let i = 0; i < count; i++) state.deck.push({ shape, kind });
  }
  for (const [id, g] of Object.entries(GUARDIANS)) {
    for (let i = 0; i < g.count; i++) state.bag.push(id);
  }
  for (let i = 0; i < VAULT_COUNT; i++) state.bag.push('vault');
  shuffle(state, state.deck);
  shuffle(state, state.bag);
  state.current = randomInt(state, state.players.length);
  startTurn(state);
  return state;
}

// ---------- questions about the state ----------

export const currentPlayer = (state) => state.players[state.current];
export const hasAbility = (state, index, explorer) =>
  state.players[index].explorer === explorer && state.staticOn !== index;
export const score = (p) => p.treasure * POINTS.treasure + p.chart * POINTS.chart;
export const toolSlots = (p) => RULES.toolSlots + (p.explorer === 'tinker' ? 1 : 0);
// Nothing left to lay: the turn being played is the last one.
export const lastTurn = (state) => !state.deck.length || !countOpenExits(state.tiles);

// Only as many tools as you may use count. Static switches off the Tinker's third slot.
export function toolBonus(state, index) {
  const usable = RULES.toolSlots + (hasAbility(state, index, 'tinker') ? 1 : 0);
  return [...state.players[index].tools].sort((a, b) => b - a).slice(0, usable)
    .reduce((sum, v) => sum + v, 0);
}

export function fightParts(state) {
  const f = state.pending;
  const me = currentPlayer(state);
  const parts = [];
  if (f.dice) parts.push({ id: 'dice', value: f.dice[0] + f.dice[1] });
  const tools = toolBonus(state, state.current);
  if (tools) parts.push({ id: 'tools', value: tools });
  if (f.flares) parts.push({ id: 'flares', value: f.flares });
  if (f.stoked) parts.push({ id: 'stoke', value: 2 });
  if (f.dice && f.dice[0] === f.dice[1] && hasAbility(state, state.current, 'gambler')) {
    parts.push({ id: 'double', value: 1 });
  }
  const near = state.players.some((p, i) =>
    i !== state.current && Math.abs(p.x - me.x) + Math.abs(p.y - me.y) <= 2);
  if (near && hasAbility(state, state.current, 'bellringer')) parts.push({ id: 'company', value: 1 });
  return parts;
}
export const fightTotal = (state) => fightParts(state).reduce((sum, p) => sum + p.value, 0);

// Tiles one step away from x,y for the current player, and how: path | wall | gate.
function stepsFrom(state, x, y) {
  const tile = tileAt(state, x, y);
  const list = [];
  for (const n of neighbours(x, y)) {
    const other = tileAt(state, n.x, n.y);
    if (!other) continue;
    const open = hasExit(tile, n.dir) && hasExit(other, opposite(n.dir));
    if (open || hasAbility(state, state.current, 'surveyor')) {
      list.push({ x: n.x, y: n.y, via: open ? 'path' : 'wall' });
    }
  }
  if (tile.kind === 'gate') {
    for (const t of Object.values(state.tiles)) {
      if (t.kind === 'gate' && t !== tile && !list.some((o) => o.x === t.x && o.y === t.y)) {
        list.push({ x: t.x, y: t.y, via: 'gate' });
      }
    }
  }
  return list;
}

// Every tile within the steps that are left, with the shortest path to it. A guardian can be
// reached but not passed, except by the Diver.
export function reachable(state) {
  if (state.phase !== 'move') return [];
  const me = currentPlayer(state);
  const seen = new Set([key(me.x, me.y)]);
  const found = [];
  let edge = [{ x: me.x, y: me.y, path: [] }];
  for (let step = 0; step < state.steps; step++) {
    const next = [];
    for (const from of edge) {
      for (const t of stepsFrom(state, from.x, from.y)) {
        if (seen.has(key(t.x, t.y))) continue;
        seen.add(key(t.x, t.y));
        const guardian = tileAt(state, t.x, t.y).guardian;
        const node = { ...t, guardian, path: [...from.path, t] };
        found.push(node);
        if (!guardian || hasAbility(state, state.current, 'diver')) next.push(node);
      }
    }
    edge = next;
  }
  return found;
}

// Everything the current player may do right now.
export function legalActions(state) {
  const me = currentPlayer(state);
  const i = state.current;
  const tile = tileAt(state, me.x, me.y);
  const list = [];

  if (state.phase === 'draw') list.push({ type: 'draw' });

  if (state.phase === 'move') {
    if (state.steps > 0) {
      for (const t of stepsFrom(state, me.x, me.y)) list.push({ type: 'move', ...t });
      if (state.mode === 'walk' && state.deck.length) {
        for (const n of neighbours(me.x, me.y)) {
          if (hasExit(tile, n.dir) && !tileAt(state, n.x, n.y)) {
            list.push({ type: 'explore', x: n.x, y: n.y, dir: n.dir });
          }
        }
      }
    }
    if (tile.guardian) list.push({ type: 'fight' });
    else {
      if (tile.vault && me.keys) list.push({ type: 'open' });
      tile.items.forEach((item, index) => list.push({ type: 'pickup', index, item }));
    }
    if (hasAbility(state, i, 'tinker') && me.tools.length < toolSlots(me)
      && me.charges.filter((c) => c === 'flare').length >= 2) list.push({ type: 'craft' });
    list.push({ type: 'end' });
  }

  if (state.phase === 'place') {
    state.pending.options.forEach((o, option) =>
      o.spots.forEach(({ x, y, rotations }) =>
        rotations.forEach((rot) => list.push({ type: 'place', option, x, y, rot }))));
  }

  if (state.phase === 'fight') {
    const f = state.pending;
    if (!f.dice) list.push({ type: 'roll' });
    else {
      if (!f.rerolled && hasAbility(state, i, 'gambler')) list.push({ type: 'reroll' });
      for (const type of Object.keys(SINGLE_USE)) if (me.charges.includes(type)) list.push({ type });
      if (!f.stoked && me.health > 0 && hasAbility(state, i, 'stoker')) list.push({ type: 'stoke' });
      list.push({ type: 'resolve' });
    }
  }

  if (state.phase === 'loot') {
    state.pending.choices.forEach((_, index) => list.push({ type: 'leave', index }));
  }
  if (state.phase === 'static') {
    state.pending.targets.forEach((player) => list.push({ type: 'static', player }));
    list.push({ type: 'static', player: null });
  }
  return list;
}

// ---------- actions ----------

const same = (a, b) => ['type', 'x', 'y', 'option', 'rot', 'index', 'player']
  .every((k) => a[k] === b[k]);

export function apply(state, action) {
  const legal = legalActions(state).find((a) => same(a, action));
  if (!legal) throw new Error(`Not allowed now: ${JSON.stringify(action)}`);
  const next = structuredClone(state);
  handlers[action.type](next, legal);
  return next;
}

const handlers = {
  move(state, { x, y, via }) {
    state.steps--;
    if (via !== 'path') log(state, via === 'gate' ? 'usedGate' : 'usedWall');
    enter(state, x, y);
  },

  explore(state, { x, y, dir }) {
    state.steps--;
    drawTiles(state, (card, keepOpen) => {
      const rotations = rotationsFor(state, card, x, y, 1 << opposite(dir), keepOpen);
      return rotations.length ? [{ x, y, rotations }] : [];
    });
  },
  draw: (state) => drawTiles(state, (card, keepOpen) => spotsFor(state, card, keepOpen)),

  place(state, { option, x, y, rot }) {
    const { options } = state.pending;
    options.forEach((o, i) => {
      if (i !== option) state.deck.splice(randomInt(state, state.deck.length + 1), 0, o.card);
    });
    const tile = { ...options[option].card, x, y, rot, guardian: null, vault: false, items: [] };
    state.tiles[key(x, y)] = tile;
    // A chamber gets its token at once, on the tile itself.
    if (tile.kind === 'chamber' && state.bag.length) {
      const token = state.bag.pop();
      if (token === 'vault') tile.vault = true;
      else tile.guardian = token;
      log(state, 'found', { token });
    }
    if (state.mode === 'free') {
      beginMoves(state);
      return;
    }
    state.pending = null;
    state.phase = 'move';
    enter(state, x, y);
  },

  fight: (state) => startFight(state),
  roll(state) {
    state.pending.dice = [rollDie(state), rollDie(state)];
  },
  reroll(state) {
    state.pending.dice = [rollDie(state), rollDie(state)];
    state.pending.rerolled = true;
  },
  flare: (state) => spend(state, 'flare'),
  blast: (state) => spend(state, 'blast'),
  stoke(state) {
    currentPlayer(state).health--;
    state.pending.stoked = true;
  },

  resolve(state) {
    const me = currentPlayer(state);
    const id = state.pending.guardian;
    const guardian = GUARDIANS[id];
    const total = fightTotal(state);
    const tile = tileAt(state, me.x, me.y);
    state.pending = null;
    if (total > guardian.strength) {
      tile.guardian = null;
      log(state, 'won', { token: id, total });
      collect(state, guardian.loot, guardian);
      return;
    }
    if (total === guardian.strength) log(state, 'tied', { token: id, total });
    else {
      me.health = Math.max(0, me.health - 1);
      log(state, 'lost', { token: id, total });
    }
    stepBack(state);
    endTurn(state);
  },

  open(state) {
    const me = currentPlayer(state);
    tileAt(state, me.x, me.y).vault = false;
    me.keys--;
    me.treasure++;
    log(state, 'opened');
    endTurn(state);
  },
  pickup(state, { index }) {
    const me = currentPlayer(state);
    const [item] = tileAt(state, me.x, me.y).items.splice(index, 1);
    collect(state, item);
  },
  leave(state, { index }) {
    const { slot, choices, guardian } = state.pending;
    const me = currentPlayer(state);
    const [left] = choices.splice(index, 1);
    tileAt(state, me.x, me.y).items.push(left);
    if (slot === 'tools') me.tools = choices.map((c) => c.value);
    if (slot === 'charges') me.charges = choices.map((c) => c.type);
    state.pending = null;
    afterLoot(state, guardian);
  },

  craft(state) {
    const me = currentPlayer(state);
    for (let i = 0; i < 2; i++) me.charges.splice(me.charges.indexOf('flare'), 1);
    me.tools.push(1);
    log(state, 'crafted');
  },
  static(state, { player }) {
    if (player !== null) {
      state.staticOn = player;
      log(state, 'gotStatic', {}, player);
    }
    state.pending = null;
    endTurn(state);
  },
  end: (state) => endTurn(state),
};

// ---------- helpers ----------

function log(state, id, data = {}, player = state.current) {
  state.log.push({ id, player, round: state.round, ...data });
  if (state.log.length > 60) state.log.shift();
}

// Take the first tiles that fit without sealing the map; others stay in the deck.
function drawTiles(state, spotsOf) {
  const wanted = hasAbility(state, state.current, 'surveyor') ? 2 : 1;
  const options = [];
  for (const keepOpen of [true, false]) {
    for (let i = 0; i < state.deck.length && options.length < wanted;) {
      const spots = spotsOf(state.deck[i], keepOpen && state.deck.length > 1);
      if (spots.length) options.push({ card: state.deck.splice(i, 1)[0], spots });
      else i++;
    }
    if (options.length) break;
  }
  state.phase = 'place';
  state.pending = { options };
}

function enter(state, x, y) {
  const me = currentPlayer(state);
  Object.assign(me, { x, y });
  me.trail.push([x, y]);
  if (me.trail.length > 200) me.trail.splice(1, 1);
  const tile = tileAt(state, x, y);
  if (tile.guardian && !hasAbility(state, state.current, 'diver')) startFight(state);
  else endIfNothingLeft(state);
}

// Out of steps: the turn ends by itself unless this tile still offers something.
function endIfNothingLeft(state) {
  if (state.steps > 0) return;
  if (!legalActions(state).some((a) => ['fight', 'open', 'pickup'].includes(a.type))) endTurn(state);
}

function startFight(state) {
  const me = currentPlayer(state);
  state.fought = true;
  state.phase = 'fight';
  state.pending = {
    guardian: tileAt(state, me.x, me.y).guardian,
    dice: null, rerolled: false, flares: 0, stoked: false,
  };
}

// A single-use weapon: its bonus counts in this fight, and it is gone.
function spend(state, type) {
  const me = currentPlayer(state);
  me.charges.splice(me.charges.indexOf(type), 1);
  state.pending.flares += SINGLE_USE[type];
}

// Back along your own trail to the last tile without a guardian.
function stepBack(state) {
  const me = currentPlayer(state);
  while (me.trail.length > 1 && tileAt(state, ...me.trail.at(-1)).guardian) me.trail.pop();
  [me.x, me.y] = me.trail.at(-1);
}

function collect(state, item, guardian = null) {
  const me = currentPlayer(state);
  const tile = tileAt(state, me.x, me.y);
  if (item.type === 'treasure') me.treasure++;
  if (item.type === 'chart') me.chart++;
  if (item.type === 'key') {
    if (me.keys < RULES.keySlots) me.keys++;
    else tile.items.push(item);
  }
  if (item.type === 'tool') {
    if (me.tools.length < toolSlots(me)) me.tools.push(item.value);
    else return choose(state, 'tools', [...me.tools.map((value) => ({ type: 'tool', value })), item], guardian);
  }
  if (item.type in SINGLE_USE) {
    if (me.charges.length < RULES.chargeSlots) me.charges.push(item.type);
    else return choose(state, 'charges', [...me.charges.map((type) => ({ type })), item], guardian);
  }
  afterLoot(state, guardian);
}

function choose(state, slot, choices, guardian) {
  state.phase = 'loot';
  state.pending = { slot, choices, guardian };
}

function afterLoot(state, guardian) {
  if (guardian?.boss) return finish(state, 'boss');
  if (guardian?.givesStatic) {
    const targets = state.players.map((_, i) => i).filter((i) =>
      i !== state.current && i !== state.staticOn && state.players[i].explorer !== 'bellringer');
    if (targets.length) {
      state.phase = 'static';
      state.pending = { targets };
      return;
    }
  }
  endTurn(state);
}

function recover(state) {
  const me = currentPlayer(state);
  const helped = me.health < RULES.health || state.staticOn === state.current;
  me.health = RULES.health;
  if (state.staticOn === state.current) state.staticOn = null;
  if (helped) log(state, 'recovered');
}

function endTurn(state) {
  const me = currentPlayer(state);
  if (tileAt(state, me.x, me.y).kind === 'spring') recover(state);
  else if (!state.fought && me.health > 0 && me.health < RULES.health
    && hasAbility(state, state.current, 'stoker')) me.health++;
  if (lastTurn(state)) return finish(state, 'tiles');
  nextPlayer(state);
  startTurn(state);
}

function nextPlayer(state) {
  state.current = (state.current + 1) % state.players.length;
  if (state.current === 0) state.round++;
}

function startTurn(state) {
  // Knocked-out players miss this turn and get up with 1 health.
  while (currentPlayer(state).health === 0) {
    currentPlayer(state).health = 1;
    log(state, 'gotUp');
    nextPlayer(state);
  }
  const me = currentPlayer(state);
  const tile = tileAt(state, me.x, me.y);
  state.pending = null;
  state.fought = false;
  state.steps = RULES.steps
    + (tile.kind === 'spring' && hasAbility(state, state.current, 'diver') ? 1 : 0);
  if (state.mode === 'free' && !lastTurn(state)) state.phase = 'draw';
  else beginMoves(state);
}

function beginMoves(state) {
  const me = currentPlayer(state);
  const tile = tileAt(state, me.x, me.y);
  state.phase = 'move';
  state.pending = null;
  if (tile.guardian && !hasAbility(state, state.current, 'diver')) startFight(state);
}

function finish(state, ending) {
  state.phase = 'over';
  state.ending = ending;
  state.pending = null;
  state.ranking = state.players
    .map((p, player) => ({ player, points: score(p), health: p.health }))
    .sort((a, b) => b.points - a.points || b.health - a.health);
  // Equal chests and equal health: they share the win.
  const [best] = state.ranking;
  for (const r of state.ranking) r.won = r.points === best.points && r.health === best.health;
}
