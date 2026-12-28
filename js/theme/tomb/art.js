// The Egyptian tomb theme: painted sandstone in lapis, gold and turquoise.
// Tiles are 100 x 100, tokens and items about 40 x 40, all centred on 0,0.
import { arms, HEX, pens } from '../shapes.js';

const INK = '#2b1a10';
const WALL = '#a8713a';
const TRIM = '#e0b04a';
const FLOOR = '#f0dcae';
const LINEN = '#f3e8cf';
const GOLD = '#efb52e';
const LAPIS = '#27509c';
const TURQ = '#2fa79c';
const RED = '#bb4128';
const BONE = '#e6d3a8';
const STONE = '#b99a6b';
const PALM = '#5c8f3e';
const WATER = '#4db4cf';
const BRONZE = '#b87a3a';

const { s, f, dot, edged, box } = pens(INK);
const around = (n, art) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i})">${art}</g>`).join('');
const mirror = (art) => art + `<g transform="scale(-1 1)">${art}</g>`;
const at = (x, y, size, art) => `<g transform="translate(${x} ${y}) scale(${size})">${art}</g>`;

// Blocks and slabs repeat every 50, so they run on from one tile to the next.
const defs = `<pattern id="tomb-blocks" width="50" height="25" patternUnits="userSpaceOnUse">
    ${box(0, 0, 50, 25, '#6f4520')}${box(0.8, 0.8, 48.4, 11.2, WALL, 'rx="1.500"')}${box(-24.2, 13.2, 48.4, 11.2, '#9c6632', 'rx="1.500"')}${box(25.8, 13.2, 48.4, 11.2, '#b27a42', 'rx="1.500"')}</pattern>
  <pattern id="tomb-slabs" width="25" height="25" patternUnits="userSpaceOnUse">
    ${box(0, 0, 25, 25, FLOOR)}${s('M0 0H25M0 0V25M0 12.500H25', 0.9, '#cbb07a')}${dot(7, 6, 0.7, '#cbb07a')}${dot(18, 19, 0.7, '#cbb07a')}</pattern>
  <linearGradient id="tomb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4f96"/><stop offset=".5" stop-color="#e8925a"/><stop offset="1" stop-color="#f7d48a"/></linearGradient>`;

// ---------- small painted signs on the wall: a sun, water, a reed, an eye ----------

const sun = dot(0, 0, 3, RED) + s('M-7 0H-4.500M7 0H4.500M0 -7V-4.500M0 7V4.500', 1.6, TRIM);
const waves = s('M-7 -2.500l3.500 -3l3.500 3l3.500 -3l3.500 3M-7 3l3.500 -3l3.500 3l3.500 -3l3.500 3', 1.7, TURQ);
const reed = s('M0 7V-3', 1.7, LINEN) + f('M0 -7Q4 -3 0 2Q-4 -3 0 -7Z', PALM);
const eye = s('M-7 0Q0 -6 7 0Q0 5 -7 0ZM-2 3L-4 7', 1.6, LINEN) + dot(0, -0.3, 1.9, LAPIS);

function tile({ shape, kind }) {
  const room = kind === 'chamber';
  const hub = (r) => (room ? `<rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="2"/>` : `<circle r="${r}"/>`);
  const size = room ? 31 : kind === 'corridor' ? 11.5 : 21;
  let extra = '';
  if (room) { // a painted floor with a sun, and a gold corner stone on every side
    extra = `<rect x="-25" y="-25" width="50" height="50" fill="${LAPIS}" stroke="${TRIM}" stroke-width="2.400"/><rect x="-21" y="-21" width="42" height="42" fill="none" stroke="${TURQ}" stroke-width="1.200"/>
      ${around(16, s('M0 -15.500V-18.500', 1.8, TRIM))}${around(4, `<path d="M-31 -31H-22L-31 -22Z" fill="${TRIM}" stroke="${INK}" stroke-width="1.200"/>`)}`;
  }
  if (kind === 'spring') { // an oasis under the palms
    extra = `<circle r="18" fill="${TRIM}" stroke="${INK}" stroke-width="1.600"/><circle r="13.500" fill="${WATER}" stroke="${INK}" stroke-width="1.400"/>${s('M-7 -1q3.500 -3 7 0t7 0M-5 5q2.500 -2.500 5 0t5 0', 1.6, '#e8fbff')}
      ${[[14, 13, 0], [-14, -13, 180]].map(([x, y, t]) => `<g transform="translate(${x} ${y}) rotate(${t})">${[-160, -110, -60, -10, 40].map((a) => `<path d="M0 0Q5 -5 12 0Q5 1 0 0Z" fill="${PALM}" stroke="${INK}" stroke-width="1" transform="rotate(${a})"/>`).join('')}${dot(0, 0, 1.8, BRONZE)}</g>`).join('')}`;
  }
  if (kind === 'gate') { // stairs going down in the dark
    extra = `${box(-17, -17, 34, 34, TRIM, `rx="2" stroke="${INK}" stroke-width="1.600"`)}${['#d9b878', '#b48c50', '#86602f', '#573a1a', '#2b1a10'].map((c, i) => box(-13, -13 + i * 5.2, 26, 26 - i * 5.2, c, `stroke="${INK}" stroke-width="1"`)).join('')}`;
  }
  return `<rect x="-50" y="-50" width="100" height="100" rx="4" fill="url(#tomb-blocks)"/>${at(-37, -37, 0.95, eye)}${at(37, -37, 0.95, sun)}${at(37, 37, 0.95, waves)}${at(-37, 37, 0.95, reed)}
    <g fill="${INK}">${arms(shape, 16)}${hub(size + 4.5)}</g>
    <g fill="${TRIM}">${arms(shape, 14.8)}${hub(size + 3.3)}</g>
    <g fill="${INK}">${arms(shape, 12.3)}${hub(size + 0.8)}</g>
    <g fill="url(#tomb-slabs)">${arms(shape, 11.5)}${hub(size)}</g>${extra}
    <rect x="-49.500" y="-49.500" width="99" height="99" rx="4" fill="none" stroke="${INK}"/>`;
}

// ---------- tokens ----------

const enemies = {
  'rust-moth': s('M-8 -5L-15 -9L-16 -14M-9 2H-17M-8 8L-14 12L-13 17M8 -5L15 -9L16 -14M9 2H17M8 8L14 12L13 17', 2.4) + edged('M0 -8Q10 -8 10 4Q9 15 0 16Q-9 15 -10 4Q-10 -8 0 -8Z', TURQ) + edged('M-6 -8Q-6 -15 0 -15T6 -8Q0 -5 -6 -8Z', LAPIS, 1.8)
    + s('M0 -6V16M-9 -2Q0 2 9 -2', 1.6) + s('M-6 3Q-6 8 -4 11M6 3Q6 8 4 11', 1.4, '#8fe0d6') + dot(-2.6, -11, 1.1, GOLD) + dot(2.6, -11, 1.1, GOLD),
  'lens-crab': s('M7 8Q17 8 15 -3T5 -14', 5.4) + s('M7 8Q17 8 15 -3T5 -14', 3, BRONZE) + edged('M6 -17L-1 -13L5 -10Z', RED, 1.5) + s('M-7 11L-10 16M-1 13V17M5 12L8 16', 2.2) + edged('M-9 3Q-6 -2 1 -1Q10 1 9 8Q6 14 -2 13T-9 3Z', BRONZE)
    + s('M-7 4L-13 0L-12 -6M-8 8L-15 9', 2.6) + edged('M-12 -5Q-17 -8 -14 -13L-12 -9L-9 -12Q-7 -7 -12 -5Z', BRONZE, 1.6) + dot(-5, 4, 1.4, GOLD) + dot(-1, 3, 1.4, GOLD) + s('M2 0Q4 6 2 12', 1.3),
  'ink-eel': s('M-4 6Q-14 8 -11 13T8 14T10 7', 5.4) + s('M-4 6Q-14 8 -11 13T8 14T10 7', 3, '#6fb58a') + edged('M-4 8Q-6 2 -11 -4Q-10 -15 0 -16Q10 -15 11 -4Q6 2 4 8Z', '#6fb58a') + edged('M-4 7Q-5 -4 0 -7Q5 -4 4 7Z', BONE, 1.4) + s('M-3 0H3M-3.500 4H3.500', 1.2)
    + dot(-4, -9, 2) + dot(4, -9, 2) + dot(-4, -9, 1.1, '#ffe36b') + dot(4, -9, 1.1, '#ffe36b') + s('M0 -5V-2L-2 0M0 -2L2 0', 1.4, RED),
  lockwarden: edged('M-7 -5L-9 -18L-3 -10H3L9 -18L7 -5Z', '#8f7a58', 1.8) + edged('M-7 -8H7L5 1L2 8H-2L-5 1Z', '#8f7a58') + f('M-2 5H2V8.500H-2Z') + s('M-5 -4L-2 -3M5 -4L2 -3', 2.4, GOLD) + edged('M-7 3L-13 15H13L7 3L3 9H-3Z', LAPIS, 1.8) + s('M-10 11H10M-8 7L-3 11M8 7L3 11', 1.6, GOLD) + s('M-1 -1L0 3L1 -1', 1.1),
  'brass-heron': s('M-10 5L-17 0M10 5L17 0', 5.6) + s('M-10 5L-17 0M10 5L17 0', 3.2, LINEN) + edged('M-9 16V4Q-9 0 0 0T9 4V16Z', LINEN) + edged('M-8 -5Q-8 -16 0 -16T8 -5Q8 3 0 3T-8 -5Z', LINEN)
    + s('M-7 -11L5 -14M-8 -1L7 -4M-4 3L7 0M-9 6L9 4M-9 11L9 9M-6 16L9 14', 1.4) + box(-6, -9.5, 12, 4.6, INK, 'rx="2"') + dot(-2.8, -7.2, 1.5, '#ffd84d') + dot(3, -7.2, 1.5, '#ffd84d') + s('M9 14L13 17M-17 0L-18 6', 2, LINEN),
  'tide-engine': edged('M-18 4L-14 -6L-7 -9H7L14 -6L18 4L16 12H10V16H-10V12H-16Z', STONE) + edged('M-7 -7L-6 -15L0 -18L6 -15L7 -7L0 -4Z', '#cfb283', 1.8) + s('M-4 -11.500H-1.500M4 -11.500H1.500', 2.4, RED) + s('M-10 12L-9 4M10 12L9 4M-14 -6L-9 -2M4 -4L2 1L5 5M-3 16L-1 10', 1.5) + dot(0, 4, 3.4) + dot(0, 4, 2, TURQ),
  'drowned-astronomer': edged('M-13 16Q-12 6 0 6T13 16Z', '#6d4a7e', 1.8) + dot(0, -1, 8.8) + dot(0, -1, 7.2, '#c58c5c') + edged('M-9 -3Q-10 -14 0 -15T9 -3Q0 -8 -9 -3Z', RED, 1.8) + edged('M-8 1Q0 -1 8 1Q8 9 0 10T-8 1Z', RED, 1.6) + dot(-3, -2.4, 1.2) + dot(3, -2.4, 1.2) + s('M8 -5L14 -3L12 2', 2.2, RED)
    + edged('M-15 9L-8 7L-7 15L-14 16Z', GOLD, 1.5) + dot(9, 12, 2.6) + dot(9, 12, 1.5, GOLD),
  'great-orrery': edged('M-9 -11L-16 9L-10 14L-7 6H7L10 14L16 9L9 -11Q0 -20 -9 -11Z', LAPIS) + s('M-10 -6L-14 7M-8 -4L-11 9M10 -6L14 7M8 -4L11 9M-6 -13H6', 1.9, GOLD) + edged('M-7 -8H7V1Q5 9 0 10Q-5 9 -7 1Z', '#4d5160', 1.8)
    + f('M-5.500 -3Q-3 -6 -1 -2.500ZM5.500 -3Q3 -6 1 -2.500Z', '#ff7a3c') + s('M-2.500 4.500H2.500', 1.7, '#ff7a3c') + edged('M-2 10H2L1 18H-1Z', GOLD, 1.4) + dot(0, -16, 4.2) + dot(0, -16, 2.8, '#15110f') + around(1, s('M-6.500 -18L-9 -20M6.500 -18L9 -20M0 -21.500V-22', 1.6, '#ff7a3c')),
};
const tiers = (n) => (n >= 12 ? '#e59a7e' : n >= 10 ? '#eebf6a' : n >= 8 ? '#efdcaa' : '#cfe0c4');

function token(face, strength) { // a chest has no strength
  const badge = `<g transform="translate(16 -17)">${dot(0, 0, 9.4)}${dot(0, 0, 8, LAPIS)}<circle r="6.900" fill="none" stroke="${GOLD}" stroke-width="1.100"/>
    <text y="3.900" text-anchor="middle" font-size="10.500" font-weight="700" fill="#fff6e0">${strength}</text></g>`;
  return `<path d="${HEX}" fill="${tiers(strength)}" stroke="${INK}" stroke-width="2.200"/>
    <path d="M0 -20L17.400 -10V10L0 20L-17.400 10V-10Z" fill="none" stroke="${BRONZE}" stroke-width="1.100"/>${face}${strength ? badge : ''}`;
}

const items = {
  vault: edged('M-15 -3L-12 -13H12L15 -3Z', LAPIS) + box(-16, -3, 32, 16, GOLD, `rx="1.500" stroke="${INK}" stroke-width="2"`) + s('M-7 -13L-8 -3M7 -13L8 -3', 2, GOLD) + s('M-16 9H16', 1.4) + at(0, 3, 1, s('M-7 0Q0 -5 7 0Q0 4 -7 0Z', 1.6) + dot(0, -0.3, 1.9, LAPIS)) + dot(-12.5, 3, 1.4, RED) + dot(12.5, 3, 1.4, RED),
  'tool-1': `<g transform="rotate(42)">${edged('M-3.500 4L-4 -9L0 -17L4 -9L3.500 4Z', '#d2d6d8', 1.8)}${s('M0 -12V3', 1.1)}${edged('M-7 3H7V6.500H-7Z', GOLD, 1.6)}${s('M0 7V14', 5)}${s('M0 7V14', 2.6, LAPIS)}${dot(0, 16, 2.8)}${dot(0, 16, 1.5, GOLD)}</g>`,
  'tool-2': s('M-12 15L-5 6', 5.4) + s('M-12 15L-5 6', 2.8, LAPIS) + edged('M-7 4L-1 -3Q-3 -13 7 -16Q16 -16 15 -6Q13 -11 8 -10Q3 -8 4 0L-3 8Z', '#d9a24a', 1.8) + s('M0 -4Q-1 -11 7 -13.500', 1.2) + s('M-9 3L-3 9', 2.6, GOLD),
  'tool-3': s('M-12 15L2 -1', 5.6) + s('M-12 15L2 -1', 3, BRONZE) + `<g transform="translate(6 -6)">${around(8, edged('M-2.600 -7L0 -12.500L2.600 -7Z', GOLD, 1.4))}<circle r="7" fill="${GOLD}" stroke="${INK}" stroke-width="1.800"/>${dot(0, 0, 3.4, RED)}</g>${s('M-9 9L-6 12', 2, GOLD)}`,
  flare: edged('M-5 -5H5L4 -2Q12 3 9 10Q6 15 0 15T-9 10Q-12 3 -4 -2Z', '#c8683a') + s('M-9.500 5H9.500', 2.4, GOLD) + s('M-8 9l2.700 -2l2.700 2l2.700 -2l2.700 2l2.700 -2l2.500 2', 1.3) + edged('M-4 -6Q-8 -11 -2 -17Q-1 -13 2 -14Q6 -10 4 -6Z', '#ff9a2e', 1.6) + f('M-1.500 -6.500Q-2 -9 0.500 -11Q2.500 -9 1.500 -6.500Z', '#ffe27a'),
  blast: s('M-14 15L6 -6', 4.8) + s('M-14 15L6 -6', 2.4, BRONZE) + `<g transform="translate(8 -8) rotate(45)">${edged('M0 -12L6 0L0 5L-6 0Z', '#ffb02e', 1.8)}${f('M0 -7L2.600 0L0 2.500L-2.600 0Z', '#fff0b0')}</g>${s('M-1 -10L-4 -13M10 3L13 6M3 -15L2 -18M16 -2L18 -1', 1.8, RED)}${s('M-1 -2L3 2', 2.4, GOLD)}`,
  key: `<ellipse cy="-8" rx="5.400" ry="6.600" fill="none" stroke="${INK}" stroke-width="5.400"/>` + s('M0 -1V15M-9 3H9M0 10H5M0 14H5', 5.4) + `<ellipse cy="-8" rx="5.400" ry="6.600" fill="none" stroke="${GOLD}" stroke-width="2.600"/>` + s('M0 -1V15M-9 3H9M0 10H5M0 14H5', 2.6, GOLD),
  treasure: edged('M-6 -3Q-17 -10 -17 2Q-13 8 -7 8ZM6 -3Q17 -10 17 2Q13 8 7 8Z', TURQ, 1.8) + s('M-9 0Q-13 0 -14 2M9 0Q13 0 14 2', 1.3, '#bff2ea') + edged('M0 -8Q8 -8 8 3Q7 13 0 14Q-7 13 -8 3Q-8 -8 0 -8Z', GOLD) + edged('M-5 -7Q-5 -13 0 -13T5 -7Q0 -5 -5 -7Z', GOLD, 1.7) + s('M0 -5V14M-7.500 -1Q0 2 7.500 -1', 1.5) + dot(0, -16.5, 2.8, RED),
  chart: edged('M-13 8Q-15 -5 -7 -12Q-3 -3 0 -3T7 -12Q15 -5 13 8Z', LAPIS) + box(-14, 7, 28, 6, GOLD, `rx="1" stroke="${INK}" stroke-width="1.800"`) + dot(0, -9, 7.4) + dot(0, -9, 5.8, '#ff9a2e') + dot(0, -9, 3, '#ffe27a') + s('M-10 0L-7 4M10 0L7 4M-4 2L0 5L4 2', 1.6, GOLD) + dot(-7, 10, 1.4, RED) + dot(0, 10, 1.4, TURQ) + dot(7, 10, 1.4, RED),
};

// ---------- the backs, and the plate behind an item ----------

const plate = box(-22, -22, 44, 44, LINEN, `rx="3" stroke="${BRONZE}" stroke-width="2.600"`);
const wingedSun = (c) => mirror(s('M5 0Q12 -5 16 -1M5 2.500Q11 0 14 3', 1.9, c)) + dot(0, 0, 4.6, c);
const tokenBack = `<path d="${HEX}" fill="${LAPIS}" stroke="${INK}" stroke-width="2.200"/>
  <path d="M0 -19L16.500 -9.500V9.500L0 19L-16.500 9.500V-9.500Z" fill="none" stroke="${GOLD}" stroke-width="1.400"/><g transform="scale(.9)">${wingedSun(GOLD)}${s('M0 7V13M-3 10H3', 1.9, GOLD)}</g>`;
const tileBack = `<rect x="-50" y="-50" width="100" height="100" rx="4" fill="url(#tomb-blocks)"/>${edged('M-36 42L-29 -30H29L36 42Z', FLOOR, 2.2)}${edged('M-35 -38H35L31 -28H-31Z', TRIM, 2.2)}
  ${edged('M-20 42L-16 -20H16L20 42Z', LAPIS, 2.200)}${s('M0 -20V42', 1.8)}${s('M-14 -8H14M-17 24H17', 2, GOLD)}<g transform="translate(0 -33) scale(1.150)">${wingedSun(RED)}</g>
  <circle cy="9" r="9" fill="${GOLD}" stroke="${INK}" stroke-width="2"/>${at(0, 9, 1, s('M-6 0Q0 -5 6 0Q0 4 -6 0Z', 1.5) + dot(0, -0.300, 1.700, LAPIS))}${[[-26, -14], [-27, 8], [-29, 30]].map(([x, y], i) => at(x, y, 0.75, [reed, sun, waves][i]) + at(-x, y, 0.75, [waves, eye, reed][i])).join('')}
  <rect x="-49" y="-49" width="98" height="98" rx="4" fill="none" stroke="${INK}" stroke-width="2"/>`;

// ---------- pawns: a robe, a broad collar and the hero's own headgear ----------

const signs = {
  surveyor: 'M-6 0Q0 -6 6 0Q0 5 -6 0ZM0 -0.300h.1M-2 3L-4 6',
  gambler: 'M0 -6L5 3H-5ZM-6 6H6',
  diver: 'M-5 5Q-6 -5 5 -5Q6 5 -5 5L1.500 -1.500',
  bellringer: 'M-5 -5H5V0Q5 5 0 6Q-5 5 -5 0ZM0 -5V6',
  stoker: 'M0 -6Q6 0 3 4T-3 4Q-5 1 -2 -1Q0 -2 0 -6Z',
  tinker: 'M-5 6V1H5V6ZM-2.500 1V-4H2.500V1',
};
const skins = { surveyor: '#8c5a38', gambler: '#e0b088', diver: '#a86c43', bellringer: '#6f4329', stoker: '#c08152', tinker: '#96603a' };
const HAIR = '#1f1512';
const caps = {
  surveyor: () => edged('M-8 2Q-11 -16 0 -16T8 2H5Q6 -9 0 -9T-5 2Z', HAIR, 1.6) + s('M-7 -10Q0 -13 7 -10', 2.4, GOLD) + dot(0, -13, 1.8, TURQ),
  gambler: (c) => edged('M-13 -9Q0 -14 13 -9Q7 -10 6 -13Q5 -19 0 -19T-6 -13Q-7 -10 -13 -9Z', BONE, 1.7) + s('M-6 -12.500Q0 -14.500 6 -12.500', 2.4, c),
  diver: (c) => edged('M-8 -5Q-10 -16 0 -16T8 -5Q0 -11 -8 -5Z', c, 1.7) + edged('M-7 -5Q0 -7 7 -5Q6 1 0 1T-7 -5Z', c, 1.5) + s('M7 -9L13 -11L12 -5', 2.6, c),
  bellringer: (c) => edged('M-7 -9Q0 -20 7 -9L12 4H6L5.500 -7Q0 -11 -5.500 -7L-6 4H-12Z', c, 1.7) + s('M-8 -6L-10 2M8 -6L10 2M-4 -13H4', 1.8, LAPIS),
  stoker: () => edged('M-7 -8Q-9 -15 -3 -15Q-5 -20 1 -23Q0 -19 4 -18Q8 -14 7 -8Q0 -12 -7 -8Z', '#d9571f', 1.7) + s('M-6.500 -9.500Q0 -13 6.500 -9.500', 2.2, GOLD),
  tinker: () => edged('M-6.500 -5Q-6 4 0 5T6.500 -5Q3 -2 0 -3T-6.500 -5Z', HAIR, 1.5) + s('M-6.500 -10Q0 -13 6.500 -10', 3, RED),
};
const pawn = (id, color) => `<ellipse cy="16" rx="13" ry="3.600" fill="${INK}" opacity=".45"/>
  ${edged('M-12 15Q-12 0 0 -2Q12 0 12 15Q0 18 -12 15Z', color)}<circle cy="-7" r="6.500" fill="${skins[id]}" stroke="${INK}" stroke-width="1.800"/>${dot(-2.3, -7, 0.9)}${dot(2.3, -7, 0.9)}
  ${s('M-7 1.500Q0 7 7 1.500', 4.4)}${s('M-7 1.500Q0 7 7 1.500', 2.2, GOLD)}${caps[id](color)}<g transform="translate(0 11) scale(.62)">${s(signs[id], 2.8)}</g>`;

// ---------- two painted jars, and the hand that reaches in ----------

const jar = (clay, dark, band, emblem) => ({
  back: `<ellipse cy="-14" rx="21" ry="6.500" fill="${dark}" stroke="${INK}" stroke-width="2"/>`,
  front: `${edged('M-21 -14Q0 -3 21 -14L20 -8Q31 2 24 15Q19 25 0 25T-24 15Q-31 2 -20 -8Z', clay)}${s('M-19.500 -8Q0 2 19.500 -8', 4.8)}${s('M-19.500 -8Q0 2 19.500 -8', 2.6, band)}
    ${s('M-23 17Q0 27 23 17', 1.6, band)}${s('M-25 3Q-31 -3 -27 -9M25 3Q31 -3 27 -9', 2.6)}${emblem}`,
});
const bags = {
  tiles: jar('#d08a4c', '#4a2812', TURQ, `<g transform="translate(0 9)">${box(-8, -8, 16, 16, WALL, `stroke="${INK}" stroke-width="1.600"`)}${s('M0 -8V8M-8 0H8', 4, FLOOR)}</g>`),
  tokens: jar(LAPIS, '#12254d', GOLD, `<g transform="translate(0 8) scale(.95)">${wingedSun(GOLD)}</g>`),
};
const fingers = 'M-6 -10L-7 3M-2 -10L-2.500 6M2 -10L2.500 6M6 -10L7 3M-7 -13L-12 -4';
const glove = `${edged('M-8 -46H8L9 -30H-9Z', LINEN)}${s('M-8 -42L8 -39M-8.500 -36L8.500 -33', 1.3)}${edged('M-10 -31H10L9 -24H-9Z', GOLD, 1.8)}${dot(0, -27.5, 2, RED)}${dot(-5.5, -27.5, 1.2, LAPIS)}${dot(5.5, -27.5, 1.2, LAPIS)}
  ${s(fingers, 7.4)}${edged('M-8.500 -24H8.500L10 -12L5 -7H-5L-10 -12Z', BRONZE)}${s(fingers, 4.200, BRONZE)}${s('M-9 -17L9 -20M-9.500 -12L9.500 -15', 2.600, LINEN)}${s('M-8.500 -1.500H-5M-4 1H-0.800M0.800 1H4M5 -1.500H8.500', 1.2)}`;

// ---------- portraits, 120 x 150: a hero in the tomb's doorway ----------

const e2 = (d, color) => edged(d, color, 2.4);
const costume = {
  surveyor: () => `${e2('M36 96Q34 26 60 24T84 96H74Q80 66 74 48Q60 40 46 48Q40 66 46 96Z', HAIR)}${s('M42 66V94M78 66V94', 1.6, '#5a4236')}${s('M43 46Q60 36 77 46', 6.4)}${s('M43 46Q60 36 77 46', 3.6, GOLD)}${dot(60, 40, 5.4)}${dot(60, 40, 3.6, TURQ)}
    ${s('M49 60Q53 56 58 60H48M71 60Q67 56 62 60H72', 2)}${s('M55 72Q60 75 65 72', 2)}${s('M38 90H46M74 90H82', 3, GOLD)}`,
  gambler: (c) => `${s('M50 71Q56 66 60 70Q64 66 70 71', 3.2, '#7d4a26')}${s('M56 76H64', 1.8)}${e2('M46 50Q42 66 45 72M74 50Q78 66 75 72', '#7d4a26')}${e2('M28 48Q60 34 92 48Q80 46 77 38Q74 20 60 20T43 38Q40 46 28 48Z', BONE)}${s('M44 38Q60 31 76 38', 7)}${s('M44 38Q60 31 76 38', 4, c)}${s('M52 24V30M60 22V28M68 24V30', 1.4, BRONZE)}
    ${e2('M74 36Q86 24 88 12Q76 18 74 36Z', TURQ)}`,
  diver: (c) => `${e2('M38 70Q32 26 60 24T82 70Q80 50 60 48T38 70Z', c)}${e2('M43 64Q60 58 77 64Q78 86 60 92Q42 86 43 64Z', c)}${s('M46 72Q60 68 74 72M49 80Q60 77 71 80', 1.6)}${e2('M80 48L98 44L96 60L102 72L88 66Z', c)}${s('M49 56L57 57M71 56L63 57', 2.6)}${s('M44 42Q60 34 76 42', 2.6, GOLD)}`,
  bellringer: (c) => `${s('M97 152V34', 6)}${s('M97 152V34', 3, BRONZE)}${e2('M97 12L105 30L97 38L89 30Z', '#d2d6d8')}${e2('M43 48Q44 24 60 24T77 48L92 98H76L75 52Q60 44 45 52L44 98H28Z', c)}${s('M41 60L33 94M44 74L40 96M79 60L87 94M76 74L80 96M46 36H74M50 30H70', 2.8, LAPIS)}${s('M44 49Q60 40 76 49', 3.4, GOLD)}${s('M55 73H65', 2)}${s('M49 53L56 55M71 53L64 55', 2.2)}`,
  stoker: () => `${e2('M46 46Q34 30 48 24Q44 10 62 4Q58 14 68 16Q82 22 74 34Q80 40 75 47Q60 38 46 46Z', '#d9571f')}${f('M56 34Q54 22 62 16Q62 24 68 28Q70 34 66 38Q60 36 56 34Z', '#ffb03a')}${s('M44 48Q60 38 76 48', 5.4)}${s('M44 48Q60 38 76 48', 2.8, GOLD)}${[44, 76].map((x) => `<circle cx="${x}" cy="77" r="5" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="${x}" cy="77" r="5" fill="none" stroke="${GOLD}" stroke-width="2"/>`).join('')}${s('M52 70Q60 78 68 70', 2.2)}${s('M50 53Q53 51 57 53M70 53Q67 51 63 53', 1.8)}`,
  tinker: () => `${s('M22 128L30 62', 6.4)}${s('M22 128L30 62', 3.6, BRONZE)}${e2('M17 48H44V64H17Z', STONE)}${e2('M43 62Q40 92 60 96Q80 92 77 62Q70 72 60 69Q50 72 43 62Z', HAIR)}${s('M54 75Q60 78 66 75', 2.2, '#d89a78')}${s('M43 49Q60 40 77 49', 7.4)}${s('M43 49Q60 40 77 49', 4.4, RED)}${s('M76 47L84 52M76 47L85 45', 3.4, RED)}${s('M49 55H57M63 55H71', 2.4)}`,
};
const doorway = `<rect width="120" height="150" fill="url(#tomb-sky)"/>${dot(82, 58, 11, '#ffe9a8')}${f('M8 104L38 60L66 104Z', '#b4683a')}${f('M38 60L66 104H44Z', '#8c4b28')}${f('M70 104L88 78L108 104Z', '#b4683a')}${f('M0 102Q34 92 66 102T120 98V150H0Z', '#d99c55')}
  <path d="M0 0H120V150H109L105 22H15L11 150H0Z" fill="url(#tomb-blocks)" stroke="${INK}" stroke-width="1.800"/>${box(8, 12, 104, 11, TRIM, `stroke="${INK}" stroke-width="2"`)}<g transform="translate(60 17.500) scale(.95)">${wingedSun(RED)}</g>
  ${[40, 64, 88, 112].map((y, i) => at(6.500, y, 0.62, [reed, eye, waves, sun][i]) + at(113.500, y, 0.62, [sun, waves, eye, reed][i])).join('')}`;
const collar = `${s('M40 101Q60 122 80 101', 15)}${s('M40 101Q60 122 80 101', 12, GOLD)}${s('M38 102Q60 126 82 102', 2.400, LAPIS)}${s('M43 98Q60 115 77 98', 2.400, TURQ)}`;
const portrait = (id, color) => `${doorway}${e2('M18 152V124Q20 101 46 95L52 87H68L74 95Q100 101 102 124V152Z', color)}${e2('M53 74V92Q60 98 67 92V74Z', skins[id])}${collar}
  <ellipse cx="60" cy="60" rx="16.500" ry="19" fill="${skins[id]}" stroke="${INK}" stroke-width="2.400"/>${dot(53.5, 60, 2.1)}${dot(66.5, 60, 2.1)}${s('M60 61L58.500 66H61', 1.4, '#00000066')}
  ${costume[id](color)}<circle cx="60" cy="132" r="13" fill="${LINEN}" stroke="${INK}" stroke-width="2.400"/><g transform="translate(60 132) scale(1.200)">${s(signs[id], 2.2)}</g>`;

export const art = { defs, tile, enemies, token, items, plate, tokenBack, tileBack, pawn, portrait, bags, glove };
