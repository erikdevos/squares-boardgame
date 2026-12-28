// The dev theme: gray boxes and text labels, to look at the game itself. Same sizes as every theme:
// tiles are 100 x 100, tokens and items about 40 x 40, all centred on 0,0.
import { arms, HEX, line } from '../shapes.js';
import { ENEMY_LABELS } from './labels.js';

const INK = '#222222';
const DARK = '#6b6b6b';
const MID = '#a6a6a6';
const LIGHT = '#dedede';
const WHITE = '#f7f7f7';

const box = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
const edge = `stroke="${INK}" stroke-width="1.6"`;
const text = (words, y, size, color = INK) => `<text y="${y}" text-anchor="middle" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="${size}" font-weight="700" fill="${color}">${words}</text>`;
// One or two lines in the middle of a piece.
const label = (top, bottom) => (bottom ? text(top, -1, 9) + text(bottom, 11, 12) : text(top, 3.5, 10));

// ---------- tiles. No words here: tiles turn, so a plus heals and a double square is a gate ----------

function tile({ shape, kind }) {
  const room = kind === 'chamber';
  const hub = (r) => (room || kind === 'gate' ? box(-r, -r, r * 2, r * 2, 'inherit').replace(' fill="inherit"', '') : `<circle r="${r}"/>`);
  const size = room ? 31 : kind === 'corridor' ? 11.5 : 19;
  let extra = '';
  if (room) extra = box(-26, -26, 52, 52, 'none', `stroke="${MID}" stroke-width="1.2" stroke-dasharray="4 3"`);
  if (kind === 'spring') extra = `<circle r="15" fill="${WHITE}" ${edge}/>${line('M0 -8V8M-8 0H8', INK, 4)}`;
  if (kind === 'gate') extra = box(-14, -14, 28, 28, WHITE, edge) + box(-7, -7, 14, 14, INK);
  return `${box(-50, -50, 100, 100, DARK)}<g fill="${INK}">${arms(shape, 13)}${hub(size + 1.5)}</g>
    <g fill="${LIGHT}">${arms(shape, 11.5)}${hub(size)}</g>${extra}${box(-49.5, -49.5, 99, 99, 'none', `stroke="${INK}"`)}`;
}

// ---------- tokens and items say what they give ----------

const enemies = Object.fromEntries(Object.entries(ENEMY_LABELS).map(([id, [what, amount, more]]) => [id,
  more ? text(what, -4, 8) + text(amount, 6, 10) + text(more, 14, 6.5) : label(what, amount)]));

function token(face, strength) { // a chest has no strength
  const badge = `<g transform="translate(16 -17)"><circle r="8.500" fill="${INK}"/>${text(strength, 4, 11, WHITE)}</g>`;
  return `<path d="${HEX}" fill="${strength ? LIGHT : WHITE}" ${edge}/>${face}${strength ? badge : ''}`;
}

const items = {
  vault: box(-19, -12, 38, 24, MID, edge) + text('CHEST', 3.5, 10),
  'tool-1': label('TOOL', '+1'), 'tool-2': label('TOOL', '+2'), 'tool-3': label('TOOL', '+3'),
  flare: label('ONCE', '+1'), blast: label('ONCE', '+2'),
  key: label('KEY'), treasure: label('CHEST', '1'), chart: label('BOSS', '1.5'),
};
const plate = box(-22, -22, 44, 44, WHITE, edge);
const tokenBack = `<path d="${HEX}" fill="${MID}" ${edge}/>${text('?', 7, 20)}`;
const tileBack = box(-50, -50, 100, 100, MID, edge) + text('TILE', 8, 24);

// ---------- characters are letters ----------

const LETTERS = { surveyor: 'A', gambler: 'B', diver: 'C', bellringer: 'D', stoker: 'E', tinker: 'F' };
const pawn = (id, color) => `<circle r="14" fill="${color}" stroke="${INK}" stroke-width="2"/>${text(LETTERS[id], 6, 17)}`;
const portrait = (id, color) => `${box(0, 0, 120, 150, LIGHT)}${line('M0 0L120 150M120 0L0 150', MID, 1)}
  <g transform="translate(60 68)"><circle r="32" fill="${color}" ${edge}/>${text(LETTERS[id], 15, 42)}</g><g transform="translate(60 0)">${box(-38, 121, 76, 18, LIGHT)}${text('PORTRAIT 4:5', 134, 10)}</g>`;

// ---------- two boxes to reach into, and a plain hand ----------

const bag = (word) => ({
  back: box(-24, -21, 48, 14, DARK, edge),
  front: box(-26, -13, 52, 37, MID, edge) + text(word, 9, 12),
});
const bags = { tiles: bag('TILES'), tokens: bag('TOKENS') };
const fingers = 'M-6 -10V2M-2 -10V5M2 -10V5M6 -10V2M-8 -15L-12 -7';
const glove = `${box(-6, -46, 12, 24, WHITE, edge)}${line(fingers, INK, 5.6)}${box(-9, -26, 18, 18, WHITE, edge)}${line(fingers, WHITE, 2.8)}`;

export const art = { defs: '', tile, enemies, token, items, plate, tokenBack, tileBack, pawn, portrait, bags, glove };
