// Themes may only differ in looks: the same keys, a drawing for every piece, and one set of rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THEMES, theme, useTheme } from '../js/theme/theme.js';
import { tileArt, tokenArt, itemArt, pawnArt, portraitArt, abilityArt, tileBackArt, tokenBackArt, sampleArt } from '../js/theme/art.js';
import { START_TILE, TILE_DECK, GUARDIANS, EXPLORERS } from '../js/data/rules.js';

const shape = (v) => (Array.isArray(v) ? v.length
  : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])])) : typeof v);
const texts = ({ art, images, ...rest }) => shape(rest);

test('every theme has the same texts to show', () => {
  for (const t of THEMES) assert.deepEqual(texts(t), texts(THEMES[0]), t.id);
});

test('every theme keeps the numbers and placeholders in its texts', () => {
  const marks = (t) => JSON.stringify([t.log, t.items, t.explorers].map((o) => Object.values(o)
    .map((v) => (typeof v === 'string' ? v : v.abilities.map((a) => a.text).join(' ')).match(/\{\w\}|\+?\d+/g)?.sort() ?? [])));
  for (const t of THEMES) assert.equal(marks(t), marks(THEMES[0]), t.id);
});

test('every theme draws every piece', () => {
  for (const { id } of THEMES) {
    useTheme(id);
    const all = [
      ...[START_TILE, ...TILE_DECK].map(tileArt),
      ...Object.entries(GUARDIANS).map(([g, { strength }]) => tokenArt(g, strength)), tokenArt('vault'),
      ...Object.keys(theme.items).map(itemArt), ...EXPLORERS.map(pawnArt),
      ...EXPLORERS.map(portraitArt), ...EXPLORERS.flatMap((e) => [abilityArt(e, 0), abilityArt(e, 1)]),
      tileBackArt(), tokenBackArt(), sampleArt(theme), theme.art.glove,
      ...Object.values(theme.art.bags).flatMap((b) => [b.back, b.front]),
    ];
    for (const art of all) {
      assert.ok(art, `${id}: a drawing is missing`);
      assert.doesNotMatch(art, /undefined|NaN|\[object/, id);
      for (const [, ref] of art.matchAll(/url\(#([\w-]+)\)/g)) assert.ok(theme.art.defs.includes(`id="${ref}"`), `${id}: ${ref}`);
    }
  }
  useTheme(THEMES[0].id);
});

test('an unknown theme falls back to the first one', () => {
  useTheme('nope');
  assert.equal(theme.id, 'fantasy');
});
