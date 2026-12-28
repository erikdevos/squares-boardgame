// The computer player: always a legal move, never stuck, and no peeking.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, apply } from '../js/engine/game.js';
import { decide } from '../js/engine/bot.js';
import { EXPLORERS } from '../js/data/rules.js';

const start = (mode, count, seed) => createGame({
  mode, seed, players: Array.from({ length: count }, (_, i) => ({ name: `P${i}`, explorer: EXPLORERS[(seed + i) % 6], bot: i > 0 })),
});

for (const mode of ['free', 'walk']) {
  test(`computers finish whole games (${mode})`, () => {
    for (const count of [2, 3, 4]) {
      for (let seed = 1; seed <= 6; seed++) {
        let s = start(mode, count, seed);
        let turn = '';
        let acts = 0;
        while (s.phase !== 'over') {
          const now = `${s.round}/${s.current}`;
          acts = now === turn ? acts + 1 : 0;
          turn = now;
          assert.ok(acts < 60 && s.round < 150, `${count} players, seed ${seed}: stuck in ${s.phase}`);
          s = apply(s, decide(s)); // throws when the move is not allowed
        }
      }
    }
  });
}

test('a game remembers who is played by the computer', () => {
  assert.deepEqual(start('free', 3, 1).players.map((p) => p.bot), [false, true, true]);
});

test('the computer does not look into the bags', () => {
  let s = start('free', 2, 3);
  for (let i = 0; i < 150 && s.phase !== 'over'; i++) {
    const other = structuredClone(s);
    other.deck.reverse();
    other.bag.reverse();
    other.rng += 1;
    assert.deepEqual(decide(other), decide(s));
    s = apply(s, decide(s));
  }
});
