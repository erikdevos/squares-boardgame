import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, apply, legalActions, reachable, fightTotal, score, toolBonus, lastTurn } from '../js/engine/game.js';
import { exits, hasExit, neighbours, tileAt, opposite, countOpenExits } from '../js/engine/board.js';
import { TILE_DECK, GUARDIANS, VAULT_COUNT } from '../js/data/rules.js';

const game = (a = 'gambler', b = 'stoker', seed = 1) => {
  const s = createGame({ players: [{ name: 'A', explorer: a }, { name: 'B', explorer: b }], seed, mode: 'walk' });
  Object.assign(s, { current: 0, phase: 'move', steps: 4, pending: null, fought: false });
  return s;
};
const tile = (s, x, y, extra = {}) => {
  s.tiles[`${x},${y}`] = { shape: 'cross', kind: 'corridor', x, y, rot: 0, guardian: null, vault: false, items: [], ...extra };
};
const can = (s, type) => legalActions(s).some((a) => a.type === type);
// Puts player A in a rolled fight at 1,0.
const fight = (guardian, dice, explorer = 'gambler', setup = () => {}) => {
  let s = game(explorer, explorer === 'stoker' ? 'diver' : 'stoker');
  tile(s, 1, 0, { kind: 'chamber', guardian });
  setup(s);
  s = apply(s, { type: 'move', x: 1, y: 0 });
  if (s.phase === 'move') s = apply(s, { type: 'fight' });
  s = apply(s, { type: 'roll' });
  s.pending.dice = dice;
  return s;
};

test('there are as many chambers as tokens', () => {
  const chambers = TILE_DECK.filter((t) => t.kind === 'chamber').reduce((n, t) => n + t.count, 0);
  const tokens = Object.values(GUARDIANS).reduce((n, g) => n + g.count, VAULT_COUNT);
  assert.equal(chambers, tokens);
});

test('rotation turns exits clockwise', () => {
  assert.equal(exits('corner', 0), 0b0011);
  assert.equal(exits('corner', 1), 0b0110);
  assert.equal(exits('corner', 3), 0b1001);
  assert.equal(exits('straight', 1), 0b1010);
});

test('the same seed gives the same game', () => {
  assert.deepEqual(game(), game());
});

test('apply leaves the old state alone and refuses illegal actions', () => {
  const s = game();
  const before = structuredClone(s);
  apply(s, { type: 'explore', x: 1, y: 0 });
  assert.deepEqual(s, before);
  assert.throws(() => apply(s, { type: 'move', x: 5, y: 5 }));
  assert.throws(() => apply(s, { type: 'roll' }));
});

test('placed tiles always connect and never seal the map early', () => {
  for (let seed = 1; seed <= 30; seed++) {
    let s = game('surveyor', 'diver', seed);
    for (let n = 0; n < 400 && s.deck.length; n++) {
      // Walk without guardians, so only the map is tested.
      for (const t of Object.values(s.tiles)) t.guardian = null;
      Object.assign(s, { steps: 4 });
      if (s.phase !== 'move') { s.phase = 'move'; s.pending = null; }
      const acts = legalActions(s).filter((a) => a.type === 'explore' || a.type === 'move');
      const act = acts.find((a) => a.type === 'explore') ?? acts[(n * 7 + seed) % acts.length];
      const from = s.players[s.current];
      s = apply(s, act);
      if (act.type === 'explore') {
        const places = legalActions(s);
        s = apply(s, places[n % places.length]);
        const placed = tileAt(s, act.x, act.y);
        assert.ok(hasExit(placed, opposite(act.dir)), 'connects to where you came from');
        assert.ok(hasExit(tileAt(s, from.x, from.y), act.dir));
        if (s.deck.length > 1) assert.ok(countOpenExits(s.tiles) > 0, 'map stays open');
      }
    }
  }
});

test('walls block everyone except the Surveyor', () => {
  const walled = { shape: 'straight', rot: 0 }; // up-down, so closed towards 0,0
  const g = game('gambler');
  tile(g, 1, 0, walled);
  assert.ok(!legalActions(g).some((a) => a.type === 'move'));
  const s = game('surveyor');
  tile(s, 1, 0, walled);
  assert.ok(legalActions(s).some((a) => a.type === 'move' && a.via === 'wall'));
  s.staticOn = 0;
  assert.ok(!legalActions(s).some((a) => a.type === 'move'));
});

test('gates need a partner and cost one step', () => {
  let s = game();
  tile(s, 1, 0, { kind: 'gate' });
  s = apply(s, { type: 'move', x: 1, y: 0 });
  assert.ok(!legalActions(s).some((a) => a.via === 'gate'));
  tile(s, 6, 6, { kind: 'gate' });
  s = apply(s, { type: 'move', x: 6, y: 6 });
  assert.equal(s.steps, 2);
});

test('winning gives loot and ends the turn', () => {
  const s = apply(fight('rust-moth', [3, 3], 'tinker'), { type: 'resolve' });
  assert.deepEqual(s.players[0].tools, [1]);
  assert.equal(tileAt(s, 1, 0).guardian, null);
  assert.equal(s.current, 1);
});

test('a tie costs nothing, a loss costs health; both send you back', () => {
  const away = (s) => { tile(s, 1, 0, { shape: 'cross' }); tile(s, 2, 0, { kind: 'chamber', guardian: 'lockwarden' });
    Object.assign(s.players[0], { x: 1, y: 0, trail: [[0, 0], [1, 0]] }); };
  const tie = GUARDIANS.lockwarden.strength;
  for (const [dice, health] of [[[tie - 3, 3], 5], [[tie - 4, 3], 4]]) {
    let s = game('tinker');
    away(s);
    s = apply(s, { type: 'move', x: 2, y: 0 });
    s = apply(s, { type: 'roll' });
    s.pending.dice = dice;
    s = apply(s, { type: 'resolve' });
    assert.equal(s.players[0].health, health);
    assert.deepEqual([s.players[0].x, s.players[0].y], [1, 0]);
    assert.equal(tileAt(s, 2, 0).guardian, 'lockwarden');
  }
});

test('ending a turn on a spring restores health and clears Static', () => {
  let s = game();
  s.players[0].health = 2;
  s.staticOn = 0;
  s = apply(s, { type: 'end' });
  assert.equal(s.players[0].health, 5);
  assert.equal(s.staticOn, null);
});

test('a knocked-out player misses one turn and gets up with 1 health', () => {
  let s = game();
  tile(s, 1, 0);
  Object.assign(s.players[1], { health: 0, x: 1, y: 0, trail: [[1, 0]] });
  s = apply(s, { type: 'end' });
  assert.equal(s.current, 0);
  assert.equal(s.players[1].health, 1);
});

test('a key opens a vault for a point', () => {
  let s = game();
  tile(s, 1, 0, { kind: 'chamber', vault: true });
  s = apply(s, { type: 'move', x: 1, y: 0 });
  assert.ok(!can(s, 'open'));
  s.players[0].keys = 1;
  s = apply(s, { type: 'open' });
  assert.equal(score(s.players[0]), 1);
  assert.equal(s.players[0].keys, 0);
});

test('a full bag makes you leave something, which others can pick up', () => {
  let s = fight('brass-heron', [6, 5], 'gambler', (g) => { g.players[0].tools = [1, 1]; });
  s = apply(s, { type: 'resolve' });
  assert.equal(s.phase, 'loot');
  s = apply(s, { type: 'leave', index: 0 });
  assert.deepEqual(s.players[0].tools, [1, 2]);
  assert.deepEqual(tileAt(s, 1, 0).items, [{ type: 'tool', value: 1 }]);
  s = apply(s, { type: 'move', x: 1, y: 0 });
  s = apply(s, { type: 'pickup', index: 0 });
  assert.deepEqual(s.players[1].tools, [1]);
});

test('beating an Ink Eel passes on Static, but not to the Bellringer', () => {
  let s = apply(fight('ink-eel', [6, 6]), { type: 'resolve' });
  assert.equal(s.phase, 'static');
  s = apply(s, { type: 'static', player: 1 });
  assert.equal(s.staticOn, 1);
  let b = game('gambler', 'bellringer');
  tile(b, 1, 0, { kind: 'chamber', guardian: 'ink-eel' });
  b = apply(apply(b, { type: 'move', x: 1, y: 0 }), { type: 'roll' });
  b.pending.dice = [6, 6];
  b = apply(b, { type: 'resolve' });
  assert.equal(b.phase, 'move');
  assert.equal(b.staticOn, null);
});

test('a single-use weapon is a choice after the roll, adds its bonus and is then gone', () => {
  let s = fight('brass-heron', [4, 5], 'tinker', (g) => { g.players[0].charges = ['flare', 'blast']; });
  assert.equal(fightTotal(s), 9);
  assert.ok(['flare', 'blast', 'resolve'].every((t) => legalActions(s).some((a) => a.type === t)));
  assert.equal(fightTotal(apply(s, { type: 'blast' })), 11);
  s = apply(s, { type: 'flare' });
  assert.equal(fightTotal(s), 10);
  assert.deepEqual(s.players[0].charges, ['blast']);
  s = apply(s, { type: 'resolve' });
  assert.equal(tileAt(s, 1, 0).guardian, null);
  assert.deepEqual([s.players[0].charges, s.players[0].tools], [['blast'], [2]]);
});

test('single-use weapons cannot be used before the roll', () => {
  let s = game('tinker');
  tile(s, 1, 0, { kind: 'chamber', guardian: 'brass-heron' });
  s.players[0].charges = ['flare', 'blast'];
  s = apply(s, { type: 'move', x: 1, y: 0 });
  assert.deepEqual(legalActions(s).map((a) => a.type), ['roll']);
});

test('beating the final boss ends the game and points decide', () => {
  let s = fight('great-orrery', [6, 6], 'tinker', (g) => {
    g.players[0].tools = [3, 1];
    g.players[1].treasure = 3;
  });
  s = apply(s, { type: 'resolve' });
  assert.equal(s.phase, 'over');
  assert.equal(s.ranking[0].player, 1);
  assert.deepEqual(legalActions(s), []);
});

test('Gambler: one reroll, and a double adds 1', () => {
  let s = fight('lockwarden', [4, 4]);
  assert.equal(fightTotal(s), 9);
  s = apply(s, { type: 'reroll' });
  assert.ok(!can(s, 'reroll'));
});

test('Diver: passes guardians, and has five steps from a spring', () => {
  let s = game('diver');
  tile(s, 1, 0, { kind: 'chamber', guardian: 'tide-engine' });
  tile(s, 2, 0);
  s = apply(s, { type: 'move', x: 1, y: 0 });
  assert.equal(s.phase, 'move');
  assert.ok(can(s, 'fight'));
  s = apply(s, { type: 'move', x: 2, y: 0 });
  assert.equal(s.players[0].x, 2);
  let t = game('stoker', 'diver');
  t = apply(t, { type: 'end' });
  assert.equal(t.steps, 5);
});

test('Diver: Static forces a fight at the start of the turn', () => {
  let s = game('stoker', 'diver');
  tile(s, 1, 0, { kind: 'chamber', guardian: 'rust-moth' });
  Object.assign(s.players[1], { x: 1, y: 0, trail: [[0, 0], [1, 0]] });
  s.staticOn = 1;
  s = apply(s, { type: 'end' });
  assert.equal(s.phase, 'fight');
});

test('Bellringer: +1 with company within two tiles', () => {
  const s = fight('rust-moth', [2, 1], 'bellringer');
  assert.equal(fightTotal(s), 4);
  s.players[1].x = -5;
  assert.equal(fightTotal(s), 3);
});

test('Stoker: trades health for +2 once, and recovers after a quiet turn', () => {
  let s = apply(fight('lockwarden', [4, 3], 'stoker'), { type: 'stoke' });
  assert.equal(fightTotal(s), 9);
  assert.equal(s.players[0].health, 4);
  assert.ok(!can(s, 'stoke'));
  let q = game('stoker', 'diver');
  tile(q, 1, 0);
  Object.assign(q.players[0], { x: 1, y: 0, health: 3 });
  q = apply(q, { type: 'end' });
  assert.equal(q.players[0].health, 4);
});

test('Tinker: third tool counts unless Static, and two flares make a tool', () => {
  let s = game('tinker');
  s.players[0].tools = [3, 2];
  s.players[0].charges = ['flare', 'blast', 'flare'];
  s = apply(s, { type: 'craft' });
  assert.deepEqual(s.players[0].charges, ['blast']);
  assert.equal(toolBonus(s, 0), 6);
  s.staticOn = 0;
  assert.equal(toolBonus(s, 0), 5);
});

const freeGame = (a = 'gambler', seed = 1) => {
  const s = createGame({ players: [{ name: 'A', explorer: a }, { name: 'B', explorer: 'stoker' }], seed });
  s.current = 0;
  return s;
};

test('the boss counts as 1.5 chests, on top of the chests you have', () => {
  for (const [mine, theirs, winner] of [[3, 4, 0], [3, 5, 1], [0, 1, 0], [0, 2, 1]]) {
    let s = fight('great-orrery', [6, 6], 'tinker', (g) => {
      g.players[0].tools = [3, 3];
      g.players[0].treasure = mine;
      g.players[1].treasure = theirs;
    });
    s = apply(s, { type: 'resolve' });
    assert.deepEqual([s.phase, s.ending, s.ranking[0].player], ['over', 'boss', winner]);
    assert.equal(score(s.players[0]), mine + 1.5);
  }
});
test('when the tiles run out, that turn is finished first; then most chests win', () => {
  let s = freeGame();
  s.players[1].treasure = 1;
  s.deck = [{ shape: 'cross', kind: 'corridor' }];
  s = apply(s, { type: 'draw' });
  s = apply(s, { type: 'place', option: 0, x: 1, y: 0, rot: 0 });
  assert.deepEqual([s.phase, s.current, lastTurn(s)], ['move', 0, true], 'you can still move');
  s = apply(s, { type: 'move', x: 1, y: 0 });
  s = apply(s, { type: 'end' });
  assert.deepEqual([s.phase, s.ending, s.ranking[0].player], ['over', 'tiles', 1]);
});
test('equal chests: most health wins, and equal health shares the win', () => {
  const end = (health) => {
    const s = game();
    tile(s, 1, 0);
    s.deck = [];
    s.players[1].health = health;
    Object.assign(s.players[0], { x: 1, y: 0 });
    return apply(s, { type: 'end' }).ranking.map((r) => [r.player, r.won]);
  };
  assert.deepEqual(end(3), [[0, true], [1, false]]);
  assert.deepEqual(end(5), [[0, true], [1, true]]);
});
test('free: draw, place anywhere that connects, then move with all steps', () => {
  let s = freeGame();
  tile(s, 1, 0);
  assert.deepEqual(legalActions(s), [{ type: 'draw' }]);
  s.deck[0] = { shape: 'cross', kind: 'chamber' };
  s = apply(s, { type: 'draw' });
  const cells = new Set(legalActions(s).map((a) => `${a.x},${a.y}`));
  assert.equal(cells.size, 6, 'every open side of both tiles, not only next to the player');
  s = apply(s, { type: 'place', option: 0, x: 2, y: 0, rot: 0 });
  assert.deepEqual([s.current, s.phase, s.steps, s.players[0].x], [0, 'move', 4, 0]);
  assert.ok(!can(s, 'explore'));
});

test('a new chamber always gets its token at once, on itself; a corridor never', () => {
  for (const kind of ['chamber', 'corridor']) {
    let s = freeGame();
    tile(s, 1, 0, { kind: 'chamber' }); // an older empty chamber stays empty
    s.deck[0] = { shape: 'cross', kind };
    const bag = s.bag.length;
    s = apply(s, { type: 'draw' });
    s = apply(s, { type: 'place', option: 0, x: 2, y: 0, rot: 0 });
    const t = tileAt(s, 2, 0);
    assert.equal(Boolean(t.guardian || t.vault), kind === 'chamber');
    assert.equal(s.bag.length, bag - (kind === 'chamber' ? 1 : 0));
    assert.ok(!tileAt(s, 1, 0).guardian && !tileAt(s, 1, 0).vault);
  }
});

const reach = (s) => reachable(s).map((t) => `${t.x},${t.y}:${t.path.length}`).sort();

test('reach: four steps along the path, not further', () => {
  const s = game();
  for (let x = 1; x <= 6; x++) tile(s, x, 0);
  assert.deepEqual(reach(s), ['1,0:1', '2,0:2', '3,0:3', '4,0:4']);
  s.steps = 2;
  assert.deepEqual(reach(s), ['1,0:1', '2,0:2']);
});

test('reach: walls block, and a detour counts its real steps', () => {
  const s = game();
  tile(s, 1, 0, { shape: 'straight', rot: 0 }); // up-down only, closed towards 0,0
  tile(s, 0, 1);
  tile(s, 1, 1);
  assert.deepEqual(reach(s), ['0,1:1', '1,0:3', '1,1:2']);
});

test('reach: you can go up to a guardian but not past it, until it is beaten', () => {
  const s = game();
  for (let x = 1; x <= 4; x++) tile(s, x, 0);
  s.tiles['2,0'].guardian = 'lockwarden';
  assert.deepEqual(reach(s), ['1,0:1', '2,0:2']);
  s.tiles['2,0'].guardian = null;
  assert.equal(reach(s).length, 4);
});

test('reach: every path can really be walked, step by step', () => {
  for (let seed = 1; seed <= 6; seed++) {
    let s = freeGame(['surveyor', 'diver', 'gambler'][seed % 3], seed);
    for (let n = 0; n < 150 && s.phase !== 'over'; n++) {
      for (const t of reachable(s)) {
        let w = s;
        for (const p of t.path) w = apply(w, { type: 'move', x: p.x, y: p.y });
      }
      const acts = legalActions(s);
      s = apply(s, acts[(n * 13 + seed) % acts.length]);
    }
  }
});

test('free: every placed tile connects and the whole deck can be laid', () => {
  for (let seed = 1; seed <= 20; seed++) {
    let s = freeGame(seed % 2 ? 'surveyor' : 'diver', seed);
    for (let n = 0; s.phase !== 'over' && (s.deck.length || s.phase === 'place') && n < 2000; n++) {
      const acts = legalActions(s);
      const act = s.phase === 'move' ? { type: 'end' } : acts[(n * 13 + seed) % acts.length];
      s = apply(s, act);
      if (act.type === 'place') {
        const placed = tileAt(s, act.x, act.y);
        assert.ok(neighbours(act.x, act.y).some((c) => {
          const o = tileAt(s, c.x, c.y);
          return o && hasExit(placed, c.dir) && hasExit(o, opposite(c.dir));
        }));
      }
    }
    assert.equal(s.deck.length, 0);
    assert.equal(Object.keys(s.tiles).length, 78);
  }
});

test('neighbours follow the direction order', () => {
  assert.deepEqual(neighbours(0, 0).map((n) => [n.x, n.y]), [[0, -1], [1, 0], [0, 1], [-1, 0]]);
});

test('the boss cannot be beaten without upgrades', () => {
  const [boss] = Object.values(GUARDIANS).filter((g) => g.boss);
  assert.ok(boss.strength >= 12 + 3, 'the best roll plus one small bonus is not enough');
});
