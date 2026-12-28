// Bots play whole games, to check length, stuck games and balance.
// Usage: node tools/simulate.js [games]
import { createGame, apply } from '../js/engine/game.js';
import { EXPLORERS } from '../js/data/rules.js';
import { decide } from '../js/engine/bot.js';

const GAMES = Number(process.argv[2] ?? 600);
const MAX_ROUNDS = 300;

for (const count of [2, 3, 4]) {
  const stats = { rounds: [], turns: [], tiles: [], points: [], stuck: 0, bossWon: 0, done: 0 };
  const per = Object.fromEntries(EXPLORERS.map((e) => [e, { played: 0, won: 0 }]));
  for (let seed = 1; seed <= GAMES; seed++) {
    const cast = Array.from({ length: count }, (_, i) => EXPLORERS[(seed * (1 + (seed >> 3) % 5) + i * (1 + seed % 2 * 4)) % 6]);
    if (new Set(cast).size < count) continue;
    let s = createGame({ seed: seed * 7919, players: cast.map((explorer) => ({ name: explorer, explorer })) });
    let turns = 0;
    for (let last = -1; s.phase !== 'over' && s.round <= MAX_ROUNDS;) {
      if (s.current !== last) { turns++; last = s.current; }
      s = apply(s, decide(s));
    }
    if (s.phase !== 'over') { stats.stuck++; continue; }
    stats.done++;
    stats.rounds.push(s.round);
    stats.turns.push(turns);
    stats.tiles.push(Object.keys(s.tiles).length);
    stats.points.push(s.ranking[0].points);
    if (s.players[s.ranking[0].player].chart) stats.bossWon++;
    cast.forEach((e) => per[e].played++);
    per[cast[s.ranking[0].player]].won++;
  }
  const q = (list, f) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * f)];
  console.log(`\n${count} players: ${stats.done} finished, ${stats.stuck} unfinished after ${MAX_ROUNDS} rounds`);
  for (const k of ['rounds', 'turns', 'tiles', 'points']) {
    console.log(`  ${k.padEnd(7)} 10%: ${q(stats[k], 0.1)}  median: ${q(stats[k], 0.5)}  90%: ${q(stats[k], 0.9)}`);
  }
  console.log(`  boss winner also wins on points: ${Math.round(100 * stats.bossWon / stats.done)}%`);
  console.log(`  win rate (fair share ${Math.round(100 / count)}%): ` + EXPLORERS
    .map((e) => `${e} ${per[e].played ? Math.round(100 * per[e].won / per[e].played) : '-'}% (${per[e].played})`).join(', '));
}
