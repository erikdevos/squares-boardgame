// The space station theme: a silent station in cool gray and orange, overgrown by a glowing plant.
// Tiles are 100 x 100, tokens and items about 40 x 40, all centred on 0,0.
import { arms, HEX, pens } from '../shapes.js';
import { exits, DIRS } from '../../engine/board.js';

const INK = '#141a26';
const HULL = '#3f4c60';
const PLATE = '#7488a0';
const DECK = '#d3dce4';
const WHITE = '#f3f6f8';
const STEEL = '#aebccb';
const ORANGE = '#ff8a3c';
const YELLOW = '#ffcf4a';
const TEAL = '#3fd0bd';
const SPACE = '#0d1326';
const BLOOM = '#a562d6';
const DARKBLOOM = '#5d2f86';
const GLOW = '#d9ff7d';

const { s, f, dot, edged, box } = pens(INK);
const ring = (r, color, w, y = 0) => `<circle cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
const around = (n, art) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i})">${art}</g>`).join('');

// Hull plates repeat every 50, so they run on from one tile to the next.
const defs = `<pattern id="station-hull" width="50" height="50" patternUnits="userSpaceOnUse">
    ${box(0, 0, 50, 50, HULL)}${s('M0 0H50M0 0V50M0 30H22V50M22 30L30 22H50', 1.3, '#2a3444')}${[[4, 4], [46, 4], [4, 26], [26, 46], [46, 26], [18, 46]].map(([x, y]) => dot(x, y, 1, '#6b7c93')).join('')}</pattern>
  <pattern id="station-deck" width="12.500" height="12.500" patternUnits="userSpaceOnUse">
    ${box(0, 0, 12.5, 12.5, DECK)}${s('M0 0H12.500M0 0V12.500', 0.9, '#a9b7c5')}</pattern>
  <linearGradient id="station-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1024"/><stop offset=".6" stop-color="#26346b"/><stop offset="1" stop-color="#7a4a9c"/></linearGradient>
  <radialGradient id="station-hollow"><stop offset="0" stop-color="${GLOW}"/><stop offset=".45" stop-color="#7fd06a"/><stop offset="1" stop-color="${SPACE}"/></radialGradient>`;

// ---------- tiles, drawn unrotated ----------

const porthole = (x, y) => `<g transform="translate(${x} ${y})">${dot(0, 0, 7.2)}${dot(0, 0, 6, PLATE)}${dot(0, 0, 4.4, SPACE)}${dot(-1.5, -1, 0.7, '#fff')}${dot(1.6, 1.4, 0.5, '#fff')}</g>`;
const growth = (turn) => `<g transform="rotate(${turn})">${s('M-48.500 -30Q-40 -30 -39 -38T-28 -48.500M-39 -38Q-33 -34 -29 -37', 2.6, DARKBLOOM)}
  ${s('M-48.500 -30Q-40 -30 -39 -38T-28 -48.500', 1.2, BLOOM)}${[[-45, -31, 2], [-29, -37, 2.4], [-33, -45, 1.7]].map(([x, y, r]) => dot(x, y, r + 1, DARKBLOOM) + dot(x, y, r, GLOW)).join('')}</g>`;

function tile({ shape, kind }) {
  const room = kind === 'chamber';
  const hub = (r) => (room ? `<rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="9"/>` : `<circle r="${r}"/>`);
  const size = room ? 31 : kind === 'corridor' ? 11.5 : 21;
  const lamps = DIRS.map((_, i) => (exits(shape) & (1 << i)
    ? `<g transform="rotate(${i * 90})">${[-46, -39].map((y) => box(-10, y, 2, 4, ORANGE, 'rx="1"') + box(8, y, 2, 4, ORANGE, 'rx="1"')).join('')}</g>` : '')).join('');
  let extra = '';
  if (room) {
    extra = `<rect x="-24" y="-24" width="48" height="48" rx="6" fill="${PLATE}" opacity=".5"/>${around(4, s('M-24 -13V-18Q-24 -24 -18 -24H-13', 3, ORANGE))}${ring(17, '#8ea0b4', 1.4)}`;
  }
  if (kind === 'spring') { // the med bay
    extra = `<circle r="18" fill="${TEAL}" stroke="${INK}" stroke-width="1.600"/><circle r="13.500" fill="${WHITE}" stroke="${INK}" stroke-width="1.400"/>${s('M0 -8V8M-8 0H8', 6.4)}${s('M0 -8V8M-8 0H8', 4, TEAL)}`;
  }
  if (kind === 'gate') { // a round hatch with warning stripes
    extra = `<circle r="18.500" fill="${YELLOW}" stroke="${INK}" stroke-width="1.600"/>${around(10, f('M-2.500 -18L2.500 -18L4.500 -13L-0.500 -13Z'))}<circle r="13" fill="${PLATE}" stroke="${INK}" stroke-width="1.600"/>
      ${around(6, s('M0 -12.500L6 -3', 1.5))}<circle r="4.500" fill="${SPACE}" stroke="${INK}" stroke-width="1.200"/>${dot(0, 0, 1.6, TEAL)}`;
  }
  return `<rect x="-50" y="-50" width="100" height="100" rx="4" fill="url(#station-hull)"/>${porthole(41, -41)}${porthole(-41, 41)}${growth(0)}${growth(180)}
    <g fill="${INK}">${arms(shape, 16)}${hub(size + 4.5)}</g>
    <g fill="${PLATE}">${arms(shape, 14.8)}${hub(size + 3.3)}</g>
    <g fill="${INK}">${arms(shape, 12.3)}${hub(size + 0.8)}</g>
    <g fill="url(#station-deck)">${arms(shape, 11.5)}${hub(size)}</g>${lamps}${extra}
    <rect x="-49.500" y="-49.500" width="99" height="99" rx="4" fill="none" stroke="${INK}"/>`;
}

// ---------- tokens ----------

const petal = (color, long, wide) => edged(`M0 -5Q${-wide} ${-long * 0.6} 0 ${-long}Q${wide} ${-long * 0.6} 0 -5Z`, color, 1.6);
const enemies = {
  'rust-moth': around(9, s('M0 -9V-14', 2) + dot(0, -15, 2.4) + dot(0, -15, 1.3, GLOW)) + dot(0, 0, 11) + dot(0, 0, 9.4, BLOOM) + dot(-4, -4, 1.5, '#c795ea') + dot(5, 4, 1.8, '#c795ea')
    + dot(-3, 0, 2.2, WHITE) + dot(3.5, 0, 2.2, WHITE) + dot(-2.6, 0.4, 1.1) + dot(3.1, 0.4, 1.1) + s('M-2 5Q0 6.500 2 5', 1.5),
  'lens-crab': s('M-8 -4L-15 -9L-17 -5M-9 2H-17M-8 7L-14 11L-13 15M8 -4L15 -9L17 -5M9 2H17M8 7L14 11L13 15', 2.4) + edged('M0 -14Q10 -12 10 2Q10 13 0 14Q-10 13 -10 2Q-10 -12 0 -14Z', '#5f8f94')
    + s('M0 -5V14M-9.500 -4Q0 -1 9.500 -4M-9.500 5Q0 8 9.500 5', 1.5) + dot(-3.6, -8.5, 1.9, ORANGE) + dot(3.6, -8.5, 1.9, ORANGE) + s('M-3 -14L-5 -18M3 -14L5 -18', 2),
  'ink-eel': s('M-9 16Q8 14 3 6T-2 -4', 6.4) + s('M-9 16Q8 14 3 6T-2 -4', 3.6, '#5fa05a') + edged('M3 8Q11 3 13 10Q7 13 3 8Z', '#5fa05a', 1.5) + edged('M-3 -3Q-16 -4 -14 -16Q-7 -16 -4 -10Q-2 -18 5 -18Q7 -10 2 -8Q11 -9 14 -4Q9 3 -3 -3Z', BLOOM)
    + dot(-2, -7, 4) + dot(-2, -7, 2.4, GLOW) + dot(-13, 9, 1.5, GLOW) + dot(12, -13, 1.5, GLOW) + dot(-9, 3, 1.2, GLOW),
  lockwarden: edged('M-10 -6L-18 -9V7L-10 5ZM10 -6L18 -9V7L10 5Z', PLATE, 1.8) + edged('M-12 -3Q-12 -14 0 -14T12 -3V5Q12 13 0 13T-12 5Z', WHITE) + dot(0, -3, 6.6) + dot(0, -3, 5, '#20344f') + dot(0, -3, 2.6, ORANGE) + dot(-1.8, -5, 1, '#fff')
    + s('M-5 8H5', 2.6) + s('M0 -14V-18', 1.8) + dot(0, -18, 1.8, ORANGE),
  'brass-heron': s('M-10 -4L-15 -9V-14M10 -4L15 -9V-14', 4.4) + s('M-10 -4L-15 -9V-14M10 -4L15 -9V-14', 2, STEEL) + s('M-18 -18V-14H-12V-18M18 -18V-14H12V-18', 2.4) + edged('M-10 -6H10V8H-10Z', YELLOW) + edged('M-6 -14H6V-6H-6Z', STEEL, 1.8)
    + s('M-3 -10H3', 2.6, ORANGE) + f('M-9 3L-5 -1H-1L-7 7H-9ZM0 7L8 -1H9V2L4 7Z') + edged('M-9 8H-2V15H-11ZM2 8H9L11 15H2Z', PLATE, 1.8),
  'tide-engine': s('M-8 -9V-17M8 -9V-17', 5) + s('M-8 -10V-16M8 -10V-16', 2.4, STEEL) + edged('M-12 -10H12L18 -1L15 12L9 9V15H-9V9L-15 12L-18 -1Z', '#6d7a8c') + dot(0, 3, 7) + dot(0, 3, 5.6, ORANGE) + dot(0, 3, 3, YELLOW)
    + s('M-8 -7L-3 -5.500M8 -7L3 -5.500', 2.4, GLOW) + s('M-11 0V6M11 0V6', 1.6),
  'drowned-astronomer': edged('M-13 16Q-12 7 0 7T13 16Z', '#7a3f2c', 1.8) + dot(0, -2, 13) + dot(0, -2, 11.4, STEEL) + edged('M-8.500 -4Q-8 -10 0 -10T8.500 -4Q9 5 0 6T-8.500 -4Z', '#d9a27a', 1.6) + s('M-8 -3H8', 4.2) + s('M-6 -3H-2M2 -3H6', 2, YELLOW)
    + s('M-3 2.500Q1 4.500 4 1.500', 1.5) + s('M-4 -14L-9 -18M9 8L15 5', 2.2) + dot(-9, -18, 1.7, ORANGE) + f('M-9 9Q0 14 10 9L8 13Q0 16 -7 13Z', ORANGE),
  'great-orrery': around(6, s('M0 -10Q4 -15 1 -19', 2.2, DARKBLOOM) + dot(1, -19, 1.5, GLOW)) + `<g transform="rotate(30)">${around(6, petal(DARKBLOOM, 18, 9))}</g>${around(6, petal(BLOOM, 16, 8))}
    <circle r="8" fill="url(#station-hollow)" stroke="${INK}" stroke-width="1.800"/>${around(8, f('M-1.500 -8L0 -4.500L1.500 -8Z', WHITE))}${dot(0, 0, 2.6)}`,
};
const tiers = (n) => (n >= 12 ? '#e8a9e6' : n >= 10 ? '#ffc48a' : n >= 8 ? '#d5dde6' : '#b5dcd8');

function token(face, strength) { // a chest has no strength
  const badge = `<g transform="translate(16 -17)"><rect x="-9" y="-8" width="18" height="16" rx="5" fill="${ORANGE}" stroke="${INK}" stroke-width="1.500"/>
    <text y="4" text-anchor="middle" font-size="11" font-weight="800" fill="${INK}">${strength}</text></g>`;
  return `<path d="${HEX}" fill="${tiers(strength)}" stroke="${INK}" stroke-width="2.200"/>
    <path d="M0 -20L17.400 -10V10L0 20L-17.400 10V-10Z" fill="none" stroke="${INK}" stroke-width=".9" stroke-dasharray="5 3" opacity=".45"/>${face}${strength ? badge : ''}`;
}

const items = {
  vault: box(-16, -11, 32, 24, ORANGE, `rx="3" stroke="${INK}" stroke-width="2"`) + box(-16, -3, 32, 6, STEEL, `stroke="${INK}" stroke-width="1.600"`) + s('M-9 -11V-3M9 -11V-3M-9 3V13M9 3V13', 2.2) + edged('M-5 -5H5V6H-5Z', WHITE, 1.6) + s('M-2 2H2', 1.8, TEAL) + s('M0 -2V-1', 1.8, ORANGE)
    + s('M-6 -15H6M-6 -15V-11M6 -15V-11', 2),
  'tool-1': s('M-9 10L5 -4', 7) + s('M-9 10L5 -4', 3.8, STEEL) + edged('M2 -8Q3 -16 11 -15L7 -10L10 -6L15 -10Q16 -2 8 -1Q3 -2 2 -8Z', STEEL, 1.8) + dot(-9.5, 10.5, 4.4) + dot(-9.5, 10.5, 2, WHITE),
  'tool-2': edged('M-15 6L-10 -1H4L8 3L4 8H-4L-6 14H-12L-10 8H-15Z', ORANGE, 1.8) + edged('M4 -1L10 -5L13 -2L8 3Z', STEEL, 1.6) + s('M12 -4L17 -13', 4.4, '#8ff3e6') + s('M12 -4L17 -13', 1.8, '#fff') + s('M-7 3H0', 2),
  'tool-3': s('M-12 14L2 0', 5.6) + s('M-12 14L2 0', 2.8, PLATE) + `<g transform="translate(5 -5) rotate(45)">${edged('M-11 -8H11V-2H6V3H11V9H-11Z', '#c94b3d', 1.8)}${box(5, -8, 6, 6, WHITE, `stroke="${INK}" stroke-width="1.600"`)}${box(5, 3, 6, 6, WHITE, `stroke="${INK}" stroke-width="1.600"`)}</g>${s('M13 -17L16 -14M17 -9L14 -8', 1.8, TEAL)}`,
  flare: edged('M-7 -6H7V11Q7 14 4 14H-4Q-7 14 -7 11Z', TEAL) + box(-7, 0, 14, 5, WHITE, `stroke="${INK}" stroke-width="1.500"`) + edged('M-4 -11H4V-6H-4Z', STEEL, 1.6) + s('M4 -9Q11 -9 10 -2', 2) + s('M-12 -10L-9 -8M-13 -3H-10M0 -17V-14', 1.8, ORANGE),
  blast: edged('M-14 9L-8 3H2L7 7L4 12H-3L-5 16H-10L-9 12H-14Z', PLATE, 1.8) + `<g transform="translate(6 -4) rotate(45)">${edged('M-4.500 10V-5Q-4.500 -13 0 -15Q4.500 -13 4.500 -5V10Z', WHITE, 1.8)}${f('M-4.500 -5Q-4.500 -13 0 -15Q4.500 -13 4.500 -5Z', ORANGE)}${s('M-4.500 -5H4.500', 1.6)}${dot(0, 1, 2, TEAL)}</g>${s('M14 6L17 8M-4 -12L-6 -15', 1.8, ORANGE)}`,
  key: `<g transform="rotate(-14)">${box(-14, -9, 28, 19, WHITE, `rx="3" stroke="${INK}" stroke-width="2"`)}${box(-14, -5, 28, 5, ORANGE)}${s('M-14 -5H14M-14 0H14', 1.2)}${s('M-9 5H-1', 2)}${box(5, 3, 5, 4, YELLOW, `stroke="${INK}" stroke-width="1.200"`)}</g>`,
  treasure: edged('M-10 12L-13 -2L-6 -10L-1 -2L2 -15L10 -6L12 5L8 12Z', '#8fdcf2') + s('M-13 -2L-6 1L-1 -2M-6 1V12M2 -15L4 -3L12 5M4 -3L3 12', 1.3) + f('M-6 -10L-1 -2L-6 1Z', '#dff8ff') + s('M13 -14V-10M11 -12H15M-15 -11V-8', 1.6, YELLOW),
  chart: around(5, petal(BLOOM, 17, 9)) + `<circle r="8" fill="${GLOW}" stroke="${INK}" stroke-width="1.800"/>` + ring(4.5, '#6fae3f', 1.6) + dot(0, 0, 1.8, '#4b7d2a') + dot(-3, -4, 1.4, '#fff'),
};

// ---------- the backs, and the plate behind an item ----------

const plate = box(-22, -22, 44, 44, WHITE, `rx="7" stroke="${PLATE}" stroke-width="2.600"`);
const orbit = (c) => `<ellipse rx="12.500" ry="5" transform="rotate(-28)" fill="none" stroke="${c}" stroke-width="2"/>${dot(0, 0, 5.5, c)}${dot(10.5, -6, 2, c)}`;
const tokenBack = `<path d="${HEX}" fill="#24304a" stroke="${INK}" stroke-width="2.200"/>
  <path d="M0 -19L16.500 -9.500V9.500L0 19L-16.500 9.500V-9.500Z" fill="none" stroke="${ORANGE}" stroke-width="1.400"/>${orbit(ORANGE)}`;
const tileBack = `<rect x="-50" y="-50" width="100" height="100" rx="4" fill="url(#station-hull)"/>${box(-37, -37, 74, 74, PLATE, `rx="12" stroke="${INK}" stroke-width="2.400"`)}
  ${box(-30, -30, 60, 60, '#24304a', `rx="8" stroke="${INK}" stroke-width="2"`)}${s('M0 -30V30', 2)}${s('M-18 -30L-30 -18M-30 18L-18 30M18 -30L30 -18M30 18L18 30', 5, YELLOW)}
  <circle r="17" fill="${STEEL}" stroke="${INK}" stroke-width="2.200"/><circle r="13" fill="${SPACE}" stroke="${INK}" stroke-width="1.600"/><g transform="scale(.85)">${orbit(ORANGE)}</g>
  ${[[-33, -33], [33, -33], [33, 33], [-33, 33]].map(([x, y]) => dot(x, y, 1.6)).join('')}${growth(0)}${growth(180)}<rect x="-49" y="-49" width="98" height="98" rx="4" fill="none" stroke="${INK}" stroke-width="2"/>`;

// ---------- pawns: a suit, a helmet and something on top ----------

const signs = {
  surveyor: 'M0 -6V6M-6 0H6M-4 -4L4 4M4 -4L-4 4',
  gambler: 'M-6 3L0 -5L6 3M-3 5.500H3',
  diver: 'M-6 0Q0 -6 6 0Q0 6 -6 0ZM0 0h.1',
  bellringer: 'M0 -6L1.700 -1.900L6 -1.700L2.700 1.200L3.800 5.500L0 3L-3.800 5.500L-2.700 1.200L-6 -1.700L-1.700 -1.900Z',
  stoker: 'M1 -6L-4 1H0L-1 6L4 -1H0Z',
  tinker: 'M-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M0 -6V-3.500M0 3.500V6M-6 0H-3.500M3.500 0H6',
};
const skins = { surveyor: '#8a5a3c', gambler: '#f0c6a0', diver: '#c98f64', bellringer: '#d9a57f', stoker: '#6b4430', tinker: '#f2cfae' };
const caps = {
  surveyor: () => s('M8 -14L12 -19', 2) + dot(12, -19, 2.4) + dot(12, -19, 1.3, TEAL),
  gambler: (c) => edged('M-3 -17Q0 -24 3 -17Z', c, 1.6) + s('M-8.500 -11L-13 -8M8.500 -11L13 -8', 2.6),
  diver: () => dot(-9.5, -9, 3) + dot(-9.5, -9, 1.6, YELLOW) + dot(9.5, -9, 3) + dot(9.5, -9, 1.6, YELLOW),
  bellringer: (c) => edged('M-10 -14Q0 -18 10 -14L8 -20Q0 -23 -8 -20Z', c, 1.7) + dot(0, -18.5, 1.6),
  stoker: () => edged('M-8 -13L-10 -20Q0 -25 10 -20L8 -13Q0 -16 -8 -13Z', PLATE, 1.7) + s('M-4 -18.500H4', 2.4),
  tinker: () => s('M-6 -15L-8 -20L-4 -21M6 -15L8 -20L4 -21', 2),
};
const pawn = (id, color) => `<ellipse cy="16" rx="13" ry="3.600" fill="${INK}" opacity=".45"/>${box(-9, -3, 18, 12, PLATE, `rx="3" stroke="${INK}" stroke-width="1.800"`)}
  ${edged('M-11 15V6Q-11 -2 0 -2T11 6V15Q0 18 -11 15Z', color)}${dot(0, -8, 9.8)}${dot(0, -8, 8.2, WHITE)}${edged('M-6 -9Q-6 -13 0 -13T6 -9Q6 -3 0 -3T-6 -9Z', skins[id], 1.5)}${dot(-2.2, -8, 0.9)}${dot(2.2, -8, 0.9)}
  ${caps[id](color)}<g transform="translate(0 8.500) scale(.72)">${s(signs[id], 2.6)}</g>`;

// ---------- two cargo cases, and the suit glove that reaches in ----------

const cargo = (color, dark, emblem) => ({
  back: `<rect x="-22" y="-22" width="44" height="14" rx="5" fill="${dark}" stroke="${INK}" stroke-width="2"/>`,
  front: `${edged('M-26 -13H26L24 21Q24 25 20 25H-20Q-24 25 -24 21Z', color)}${box(-28, -15, 56, 7, STEEL, `rx="3" stroke="${INK}" stroke-width="1.800"`)}${s('M-17 -8V24M17 -8V24', 1.4)}
    ${box(-21, -10.500, 7, 7, YELLOW, `rx="1.500" stroke="${INK}" stroke-width="1.500"`)}${box(14, -10.500, 7, 7, YELLOW, `rx="1.500" stroke="${INK}" stroke-width="1.500"`)}${emblem}`,
});
const bags = {
  tiles: cargo('#5d7088', '#1a2434', `<g transform="translate(0 9)">${box(-8, -8, 16, 16, '#24304a', `rx="2" stroke="${INK}" stroke-width="1.600"`)}${s('M0 -8V8M-8 0H8', 4, WHITE)}</g>`),
  tokens: cargo(ORANGE, '#5a2a10', `<g transform="translate(0 9) scale(.85)">${orbit(INK)}</g>`),
};
const fingers = 'M-6 -10L-7 3M-2 -10L-2.500 6M2 -10L2.500 6M6 -10L7 3M-7 -13L-12 -4';
const glove = `${box(-8, -46, 16, 16, WHITE, `rx="3" stroke="${INK}" stroke-width="2"`)}${s('M-7 -41H7M-7 -36H7', 1.3, STEEL)}${box(-11, -32, 22, 6, ORANGE, `rx="3" stroke="${INK}" stroke-width="1.800"`)}
  ${s(fingers, 8)}${edged('M-9 -26H9L10.500 -12L5 -7H-5L-10.500 -12Z', WHITE)}${s(fingers, 4.8, WHITE)}${s('M-8.500 -2H-5M-4 0H-0.800M0.800 0H4M5 -2H8.500', 1.4, ORANGE)}${box(-5, -21, 10, 6, '#24304a', `rx="1.500" stroke="${INK}" stroke-width="1.300"`)}${s('M-3 -18H1', 1.5, TEAL)}`;

// ---------- portraits, 120 x 150: the crew in front of a window ----------

const e2 = (d, color) => edged(d, color, 2.4);
const costume = {
  surveyor: () => `${e2('M41 66Q34 30 60 30T79 66L74 72Q76 50 66 46Q52 52 45 50Q44 60 46 72Z', '#d5dbe6')}${e2('M42 53H78L75 64Q68 66 61 62H59Q52 66 45 64Z', TEAL)}${s('M48 57H54', 1.8, '#fff')}${s('M55 72Q60 75 66 71', 1.8)}${s('M80 56Q84 72 70 77', 2)}${dot(69, 77, 2.4)}`,
  gambler: (c) => `${e2('M42 56Q38 28 60 28T78 56L73 46Q60 41 47 46Z', c)}${e2('M41 50L36 62L42 72L46 60ZM79 50L84 62L78 72L74 60Z', '#7a4a2e')}${s('M42 40H78', 7)}${dot(52, 40, 7)}${dot(68, 40, 7)}${dot(52, 40, 4.8, '#9be8f5')}${dot(68, 40, 4.8, '#9be8f5')}${s('M53 70Q61 76 68 67', 2)}${s('M50 54L56 55M70 52L64 55', 2.2, '#7a4a2e')}`,
  diver: (c) => `${e2('M36 78Q28 26 60 26T84 78L76 82Q80 60 74 48Q60 42 46 48Q40 60 44 82Z', c)}${e2('M46 66Q60 62 74 66V74Q70 84 60 84T46 74Z', '#4c5a6e')}${dot(54, 74, 2.6)}${dot(66, 74, 2.6)}${s('M60 69V79', 1.4)}${[37, 83].map((x) => dot(x, 48, 6.4) + dot(x, 48, 4.4, YELLOW)).join('')}`,
  bellringer: (c) => `${e2('M44 62Q43 84 60 88Q77 84 76 62Q70 72 60 70Q50 72 44 62Z', '#cfd4da')}${s('M55 74H65', 2)}${s('M50 53L56 54M70 53L64 54', 2.6, '#cfd4da')}${e2('M38 46Q34 28 60 26T82 46Q60 38 38 46Z', c)}${e2('M40 48Q60 38 80 48Q60 46 40 52Z', INK)}<g transform="translate(60 35) scale(.85)">${f(signs.bellringer)}</g>`,
  stoker: () => `${e2('M36 46Q34 14 60 12T84 46L78 50Q60 42 42 50Z', PLATE)}${e2('M46 22H74V34H46Z', '#24304a')}${s('M50 26H58', 1.8, TEAL)}${dot(38, 50, 4)}${dot(82, 50, 4)}${s('M53 70Q60 77 68 70', 2, WHITE)}${s('M47 64L51 68M72 65L69 68', 3, '#3c241a')}${s('M50 53L56 55M70 53L64 55', 2.4)}`,
  tinker: () => `${dot(60, 20, 11.2)}${dot(60, 20, 8.8, '#c9502f')}${e2('M42 60Q34 40 46 34Q60 24 74 34Q86 40 78 60Q76 46 60 46T42 60Z', '#c9502f')}${s('M42 47Q60 38 78 47', 5)}${s('M42 47Q60 38 78 47', 2.6, TEAL)}${s('M54 71Q60 76 66 71', 2)}${[[49, 66], [52, 68], [68, 68], [71, 66]].map(([x, y]) => dot(x, y, 0.9, '#b9764c')).join('')}${s('M80 62L90 46', 4.6)}${s('M80 62L90 46', 2.2, STEEL)}${s('M88 42Q88 48 94 48', 3)}`,
};
const stars = [[22, 30], [34, 16], [92, 20], [100, 44], [18, 66], [80, 34], [26, 88], [101, 92]].map(([x, y], i) => dot(x, y, i % 3 ? 0.9 : 1.6, '#fff')).join('');
const backdrop = `<rect width="120" height="150" fill="url(#station-sky)"/>${stars}<circle cx="94" cy="70" r="20" fill="${ORANGE}" opacity=".85"/><path d="M76 62Q94 70 113 64M75 75Q94 84 112 78" stroke="#c45f22" stroke-width="3" fill="none"/>
  <ellipse cx="94" cy="70" rx="31" ry="6" transform="rotate(-18 94 70)" fill="none" stroke="${YELLOW}" stroke-width="2.400"/>
  <path d="M0 0H120V150H0ZM20 12Q12 12 12 20V130Q12 138 20 138H100Q108 138 108 130V20Q108 12 100 12Z" fill="url(#station-hull)" fill-rule="evenodd" stroke="${INK}" stroke-width="2"/>${[[6, 6], [114, 6], [6, 75], [114, 75]].map(([x, y]) => dot(x, y, 1.8, STEEL)).join('')}
  <g transform="translate(50 50)">${growth(0)}</g>`;
const portrait = (id, color) => `${backdrop}${e2('M14 152V126Q18 104 42 98H78Q102 104 106 126V152Z', color)}${s('M30 152V122M90 152V122', 2)}${s('M18 122L30 116M102 122L90 116', 5, WHITE)}${e2('M53 74V94H67V74Z', skins[id])}
  <ellipse cx="60" cy="97" rx="27" ry="9" fill="${WHITE}" stroke="${INK}" stroke-width="2.400"/><ellipse cx="60" cy="95" rx="18" ry="5" fill="#24304a" stroke="${INK}" stroke-width="1.600"/>${e2('M53 80V94Q60 98 67 94V80Z', skins[id])}
  <ellipse cx="60" cy="60" rx="16.500" ry="19" fill="${skins[id]}" stroke="${INK}" stroke-width="2.400"/>${dot(53.5, 59, 2.1)}${dot(66.5, 59, 2.1)}${s('M60 60L58.500 65H61', 1.4, '#00000066')}
  ${costume[id](color)}${box(45, 116, 30, 27, WHITE, `rx="6" stroke="${INK}" stroke-width="2.400"`)}<g transform="translate(60 129.500) scale(1.450)">${s(signs[id], 2.1)}</g>`;

export const art = { defs, tile, enemies, token, items, plate, tokenBack, tileBack, pawn, portrait, bags, glove };
