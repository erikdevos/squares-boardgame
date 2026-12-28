// The computer player, in the game and in simulations: decide(state) picks one legal action. It
// avoids bad odds while there are tiles left; after that it takes any chance to win. It never peeks
// into the bags: it only counts how many tiles are left.
import { legalActions, currentPlayer, fightTotal, toolBonus, hasAbility, score } from './game.js';
import { tileAt, neighbours, hasExit, opposite, key } from './board.js';
import { GUARDIANS, SINGLE_USE } from '../data/rules.js';

function winChance(bonus, strength) {
  let wins = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b + bonus > strength) wins++;
  return wins / 36;
}

// Breadth-first search to the best goal; returns the first step.
function plan(state) {
  const me = currentPlayer(state);
  const i = state.current;
  const flares = me.charges.reduce((sum, c) => sum + SINGLE_USE[c], 0);
  const bonus = toolBonus(state, i) + flares;
  const queue = [{ x: me.x, y: me.y, d: 0, first: null }];
  const seen = new Set([key(me.x, me.y)]);
  let best = null;
  const offer = (value, node, first) => {
    const v = value - node.d * 0.35;
    if (!best || v > best.v) best = { v, first };
  };
  while (queue.length) {
    const node = queue.shift();
    const t = tileAt(state, node.x, node.y);
    if (node.d > 0) {
      if (t.guardian) {
        const g = GUARDIANS[t.guardian];
        const p = winChance(bonus, g.strength);
        const worth = { tool: (g.loot.value ?? 0) * 2, key: me.keys ? 0 : 6, treasure: 9, chart: 10, flare: 2, blast: 3 }[g.loot.type];
        if (p > (state.deck.length ? 0.25 : 0)) offer(worth * p * (me.health > 1 ? 1 : 0.4), node, node.first);
        if (!hasAbility(state, i, 'diver')) continue;
      }
      if (t.vault && me.keys) offer(14, node, node.first);
      if (t.kind === 'spring') offer((5 - me.health) * 1.6 + (state.staticOn === i ? 2 : 0), node, node.first);
      for (const item of t.items) {
        if (item.type === 'tool' && item.value > Math.min(...me.tools, me.tools.length < 2 ? 0 : 9)) offer(item.value * 2, node, node.first);
        if (item.type === 'key' && !me.keys) offer(7, node, node.first);
      }
    }
    for (const n of neighbours(node.x, node.y)) {
      const o = tileAt(state, n.x, n.y);
      if (!o) {
        if (state.mode === 'walk' && hasExit(t, n.dir) && state.deck.length) {
          offer(me.health > 1 ? 3.5 : 0.5, node, node.first ?? { type: 'explore', x: n.x, y: n.y });
        }
        continue;
      }
      if (seen.has(key(n.x, n.y))) continue;
      const open = hasExit(t, n.dir) && hasExit(o, opposite(n.dir));
      if (!open && !hasAbility(state, i, 'surveyor')) continue;
      seen.add(key(n.x, n.y));
      queue.push({ x: n.x, y: n.y, d: node.d + 1, first: node.first ?? { type: 'move', x: n.x, y: n.y } });
    }
    if (t.kind === 'gate') {
      for (const o of Object.values(state.tiles)) {
        if (o.kind !== 'gate' || seen.has(key(o.x, o.y))) continue;
        seen.add(key(o.x, o.y));
        queue.push({ x: o.x, y: o.y, d: node.d + 1, first: node.first ?? { type: 'move', x: o.x, y: o.y } });
      }
    }
  }
  return best;
}

export function decide(state) {
  const acts = legalActions(state);
  const pick = (type) => acts.find((a) => a.type === type);
  const me = currentPlayer(state);
  if (state.phase === 'fight') {
    if (pick('roll')) return pick('roll');
    const gap = GUARDIANS[state.pending.guardian].strength - fightTotal(state); // win needs gap < 0
    const flares = me.charges.reduce((sum, c) => sum + SINGLE_USE[c], 0);
    if (gap >= 0) {
      if (flares > gap) return (gap < 1 && pick('flare')) || pick('blast') || pick('flare'); // the cheapest that wins
      if (pick('stoke') && gap < 2 && me.health > 1) return pick('stoke');
      if (pick('reroll')) return pick('reroll');
      if (pick('stoke') && flares + 2 > gap && me.health > 1) return pick('stoke');
    }
    return pick('resolve');
  }
  if (state.phase === 'loot') {
    const rank = (c) => (c.type === 'tool' ? c.value : SINGLE_USE[c.type] ?? 0);
    const c = state.pending.choices;
    return { type: 'leave', index: c.reduce((low, item, n) => (rank(item) < rank(c[low]) ? n : low), 0) };
  }
  if (state.phase === 'static') {
    const t = [...state.pending.targets].sort((a, b) => score(state.players[b]) - score(state.players[a]));
    return { type: 'static', player: t[0] };
  }
  if (state.phase === 'draw') return pick('draw');
  if (state.phase === 'place') { // near yourself, like a person would
    const far = (a) => Math.abs(a.x - me.x) + Math.abs(a.y - me.y);
    const near = Math.min(...acts.map(far));
    const close = acts.filter((a) => far(a) === near);
    return close[state.deck.length % close.length];
  }
  if (pick('open')) return pick('open');
  if (pick('craft') && me.tools.length < 3) return pick('craft');
  const pickup = acts.find((a) => a.type === 'pickup' && ((a.item.type === 'key' && !me.keys)
    || (a.item.type === 'tool' && (me.tools.length < 2 || a.item.value > Math.min(...me.tools)))));
  if (pickup) return pickup;
  const here = tileAt(state, me.x, me.y);
  if (here.kind === 'spring' && me.health <= 2) return pick('end');
  if (pick('fight') && winChance(toolBonus(state, state.current), GUARDIANS[here.guardian].strength) > (state.deck.length ? 0.4 : 0)) return pick('fight');
  if (state.steps > 0) {
    const best = plan(state);
    const step = best?.first;
    if (here.kind === 'spring' && (5 - me.health) * 1.6 + (state.staticOn === state.current ? 2 : 0) > (best?.v ?? 0)) return pick('end');
    if (step && acts.some((a) => a.type === step.type && a.x === step.x && a.y === step.y)) return step;
  }
  return pick('end');
}
