// The fantasy theme: a ruined castle in gray stone, overgrown with leaves and branches.
// Tiles are 100 x 100, tokens and items about 40 x 40, all centred on 0,0.
import { arms, HEX, circle, fill, line } from '../shapes.js';

const INK = '#231c17';
const STONE = '#8f8d86';
const STEEL = '#c3cad1';
const FLOOR = '#d8ccb0';
const PARCHMENT = '#eee3c8';
const GOLD = '#dda93a';
const WINE = '#8e2f2b';
const RED = '#c8453a';
const LEAF = '#7c9c42';
const MOSS = '#56752f';
const BARK = '#7a5230';
const WATER = '#5fa8c4';

const s = (d, w, color = INK) => line(d, color, w);
const f = (d, color = INK) => fill(d, color);
const dot = (x, y, r, color = INK) => circle(x, y, r, color);
const edged = (d, color, w = 2) => `<path d="${d}" fill="${color}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const box = (x, y, w, h, color, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" ${extra}/>`;
const mirror = (art) => art + `<g transform="scale(-1 1)">${art}</g>`;

// ---------- leaves, bricks and slabs ----------

const leaf = (x, y, turn, color = LEAF, size = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">
  <path d="M0 0Q-5 -5 0 -12Q5 -5 0 0Z" fill="${color}"/><path d="M0 0V-8" stroke="${INK}" stroke-width=".7" opacity=".5"/></g>`;

// Bricks and slabs repeat every 50, so they run on from one tile to the next.
const defs = `<pattern id="fantasy-bricks" width="25" height="20" patternUnits="userSpaceOnUse">
    ${box(0, 0, 25, 20, '#35332e')}${box(0.7, 0.7, 23.6, 8.6, '#54524c', 'rx="1.2"')}${box(-11.8, 10.7, 23.6, 8.6, '#4c4a45', 'rx="1.2"')}${box(13.2, 10.7, 23.6, 8.6, '#5a5851', 'rx="1.2"')}</pattern>
  <pattern id="fantasy-slabs" width="25" height="25" patternUnits="userSpaceOnUse">
    ${box(0, 0, 25, 25, FLOOR)}${s('M0 0H25M0 12.500H25M8 0V12.500M19 12.500V25', 0.9, '#a89a7c')}</pattern>
  <linearGradient id="fantasy-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f8fa0"/><stop offset=".55" stop-color="#d9c79a"/><stop offset="1" stop-color="#b98a55"/></linearGradient>`;

// ---------- tiles, drawn unrotated ----------

const branch = (turn, x, y) => `<g transform="rotate(${turn}) translate(${x} ${y})">${s('M-14 -13Q-6 -11 -2 -4T11 4', 1.8, BARK)}
  ${leaf(-8, -11, 20, MOSS)}${leaf(-3, -5, -75)}${leaf(1, 0, 60)}${leaf(5, 3, 170, MOSS)}${leaf(11, 4, 115)}</g>`;
const ivy = branch(0, -35, -35) + branch(180, -35, -35);
const mossy = [[34, -40, 7], [40, -33, 5], [-41, 33, 6], [-33, 40, 7]].map(([x, y, r]) => dot(x, y, r, MOSS)).join('');

function tile({ shape, kind }) {
  const room = kind === 'chamber';
  const hub = (r) => (room ? `<rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="5"/>` : `<circle r="${r}"/>`);
  const size = room ? 31 : kind === 'corridor' ? 11.5 : 21;
  let extra = '';
  if (room) { // corner stones and a worn rug
    extra = `<rect x="-24" y="-24" width="48" height="48" rx="3" fill="${WINE}" opacity=".82"/><rect x="-21" y="-21" width="42" height="42" rx="2" fill="none" stroke="${GOLD}" stroke-width="1.2"/>`
      + [[-27, -27], [27, -27], [27, 27], [-27, 27]].map(([x, y]) => box(x - 4, y - 4, 8, 8, STONE, `rx="1.5" stroke="${INK}" stroke-width="1"`)).join('');
  }
  if (kind === 'spring') {
    const stones = Array.from({ length: 10 }, (_, i) => `<path d="M0 -18V-12.500" transform="rotate(${i * 36})"/>`).join('');
    extra = `<circle r="18" fill="${STONE}" stroke="${INK}" stroke-width="1.6"/><g stroke="${INK}" stroke-width="1.2">${stones}</g><circle r="12.500" fill="${WATER}" stroke="${INK}" stroke-width="1.4"/>
      ${s('M-7 -2q3.500 -3 7 0t7 0M-5 4q2.500 -2.500 5 0t5 0', 1.6, PARCHMENT)}${leaf(13, 14, 130, LEAF, 0.9)}${leaf(-14, -11, -40, LEAF, 0.9)}`;
  }
  if (kind === 'gate') { // a spiral staircase, seen from above
    const treads = Array.from({ length: 11 }, (_, i) => `<path d="M0 0L-5 -17A17.700 17.700 0 0 1 5 -17Z" transform="rotate(${i * 30})" fill="#e4d9bf" fill-opacity="${1 - i * 0.085}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`).join('');
    extra = `<circle r="18.500" fill="${INK}"/>${treads}<circle r="4" fill="${STONE}" stroke="${INK}" stroke-width="1.4"/>`;
  }
  return `<rect x="-50" y="-50" width="100" height="100" rx="4" fill="url(#fantasy-bricks)"/><g opacity=".75">${mossy}</g>${ivy}
    <g fill="${INK}">${arms(shape, 16)}${hub(size + 4.5)}</g>
    <g fill="${STONE}">${arms(shape, 14.8)}${hub(size + 3.3)}</g>
    <g fill="${INK}">${arms(shape, 12.3)}${hub(size + 0.8)}</g>
    <g fill="url(#fantasy-slabs)">${arms(shape, 11.5)}${hub(size)}</g>${extra}
    <rect x="-49.5" y="-49.5" width="99" height="99" rx="4" fill="none" stroke="${INK}"/>`;
}

// ---------- tokens ----------

const enemies = {
  'rust-moth': edged('M-7 -5L-18 -9L-8 5ZM7 -5L18 -9L8 5Z', MOSS, 1.8) + edged('M-9 -4Q-8 -12 0 -12T9 -4Q9 8 0 13Q-9 8 -9 -4Z', LEAF, 1.8)
    + f('M-6 -4L-1 -1.500Q-4 2 -6 -4ZM6 -4L1 -1.500Q4 2 6 -4Z', GOLD) + s('M-5 6L-2.500 4.500L0 6.500L2.500 4.500L5 6', 1.8) + s('M-7 -5L-1 -2.500M7 -5L1 -2.500', 1.6),
  'lens-crab': edged('M-6 0H6L8 13Q0 16 -8 13Z', PARCHMENT) + edged('M-15 1Q-14 -14 0 -14T15 1Q0 5 -15 1Z', RED)
    + dot(-7, -5, 2.4, PARCHMENT) + dot(1, -9, 2.6, PARCHMENT) + dot(9, -4, 2, PARCHMENT) + s('M-5 5L-1.500 7M5 5L1.500 7', 1.8) + s('M-2.500 11.500Q0 9.500 2.500 11.500', 1.6),
  'ink-eel': s('M-7 -3Q-13 5 -10 14M7 -3Q13 5 10 14M-5 0Q-8 8 -6 14', 2.6) + dot(0, 3, 8) + dot(0, 3, 6.4, '#a8b765') + f('M0 2L6 7L0 7Z', MOSS)
    + dot(-3, 1.5, 1.3) + dot(3.5, 1.5, 1.3) + s('M-4 8H-1', 1.4) + edged('M-15 -4Q0 -9 15 -4Q7 -4 6 -7L8 -17L-6 -8Q-7 -4 -15 -4Z', '#5b3f78', 1.8),
  lockwarden: edged('M-5 0L-9 -9L-18 -10L-15 -2L-17 3L-11 4L-7 9ZM5 0L9 -9L18 -10L15 -2L17 3L11 4L7 9Z', STONE, 1.8) + edged('M-6 -6L-8 -14L-2 -10H2L8 -14L6 -6Q9 4 5 13H-5Q-9 4 -6 -6Z', '#a9a69d', 1.8)
    + dot(-2.8, -4, 1.6, GOLD) + dot(2.8, -4, 1.6, GOLD) + s('M-3 1H3M-2 1V3M2 1V3', 1.5) + s('M-3 13V9M3 13V9', 1.5),
  'brass-heron': s('M-2 -12Q-14 -20 -15 -5', 4.5, WINE) + edged('M-10 -3Q-10 -14 0 -14T10 -3V9L0 15L-10 9Z', '#3a3a40') + s('M-7 -2H7', 3.2, GOLD) + s('M0 -13V13', 1.8, STEEL)
    + [[-4.5, 4], [4.5, 4], [-4.5, 8], [4.5, 8]].map(([x, y]) => dot(x, y, 1, STEEL)).join(''),
  'tide-engine': edged('M-16 15Q-16 3 -9 1H9Q16 3 16 15Z', '#6e7f63') + edged('M-10 -3L-15 -7L-10 -9Q-7 -15 0 -15T10 -9L15 -7L10 -3Q12 9 0 9T-10 -3Z', '#8a9c7a')
    + s('M-6 -7H6', 3) + dot(-3.500, -4, 1.4, GOLD) + dot(3.500, -4, 1.4, GOLD) + dot(0, -0.500, 2.2, '#6e7f63') + s('M-6 4H6', 1.8) + f('M-6 4L-4.500 -1L-3 4ZM6 4L4.500 -1L3 4Z', PARCHMENT),
  'drowned-astronomer': dot(0, 3, 9.6) + dot(0, 3, 8, '#e0b389') + edged('M-7 7Q0 4 7 7Q6 15 0 17Q-6 15 -7 7Z', BARK, 1.4) + s('M-7.500 1H7.500', 4.4) + dot(-3, 1, 1.2, PARCHMENT) + dot(3, 1, 1.2, PARCHMENT)
    + s('M4 -9Q12 -18 17 -11', 3, RED) + edged('M-16 -4Q0 -10 16 -4Q9 -6 7 -11Q0 -16 -7 -11Q-9 -6 -16 -4Z', '#35557d', 1.8) + dot(-5, -8, 1.8, GOLD),
  'great-orrery': s('M-5 -9Q-8 -15 -14 -16M-9 -13L-9 -18M5 -9Q8 -15 14 -16M9 -13L9 -18M-9 -2Q-15 -2 -17 3M9 -2Q15 -2 17 3M-6 9Q-10 14 -15 13M6 9Q10 14 15 13', 2.6)
    + leaf(-14, -15, -60, MOSS, 0.6) + leaf(14, -15, 60, MOSS, 0.6) + leaf(-16, 3, -130, MOSS, 0.6) + leaf(16, 3, 130, MOSS, 0.6) + edged('M-9 -7L-5 -11L-2 -8L0 -13L2 -8L5 -11L9 -7Q11 6 0 16Q-11 6 -9 -7Z', BARK)
    + f('M-7 -3L-1.500 0Q-5 4 -7 -3ZM7 -3L1.500 0Q5 4 7 -3Z', '#ffd84d') + s('M-4 8L-2 6L0 8L2 6L4 8', 1.7) + s('M0 -7V-3', 1.4),
};
const tiers = (n) => (n >= 12 ? '#eda58f' : n >= 10 ? '#e6bd73' : n >= 8 ? '#d9d2a4' : '#c9d5b5');

function token(face, strength) { // a chest has no strength
  const badge = `<g transform="translate(16 -17)"><path d="M-8.500 -8Q0 -11 8.500 -8V1Q7 7 0 10Q-7 7 -8.500 1Z" fill="${WINE}" stroke="${INK}" stroke-width="1.4"/>
    <text y="3.500" text-anchor="middle" font-size="11" font-weight="700" fill="#fff6e0">${strength}</text></g>`;
  return `<path d="${HEX}" fill="${tiers(strength)}" stroke="${INK}" stroke-width="2.2"/>
    <path d="M0 -20L17.400 -10V10L0 20L-17.400 10V-10Z" fill="none" stroke="${BARK}" stroke-width=".9" opacity=".7"/>${face}${strength ? badge : ''}`;
}

const items = {
  vault: edged('M-15 -2V-5Q-14 -14 0 -14T15 -5V-2Z', '#93653a') + box(-16, -2, 32, 15, BARK, `rx="1.500" stroke="${INK}" stroke-width="2"`) + s('M-15 4H15M-15 8.500H15', 0.9)
    + s('M-10 -11V13M10 -11V13', 3.6, STEEL) + edged('M-5 -4H5V3Q5 7 0 8Q-5 7 -5 3Z', GOLD, 1.6) + dot(0, 0, 1.6) + s('M0 0V4', 1.6),
  'tool-1': s('M-13 14L5 -5', 5) + s('M-13 14L5 -5', 2.6, BARK) + edged('M3 -6Q3 -13 14 -15Q12 -4 6 -3Z', STEEL, 1.8) + s('M5 -5L12 -13', 1) + s('M1 -5L6 0', 3, WINE),
  'tool-2': edged('M-4 3L10 -13L14 -14L13 -10L-1 6Z', STEEL, 1.8) + s('M-1 3L11 -11', 1) + s('M-8 0L2 9', 5) + s('M-8 0L2 9', 2.6, GOLD) + s('M-5 6L-11 12', 4.6, BARK) + dot(-12, 13, 3) + dot(-12, 13, 1.7, GOLD),
  'tool-3': s('M-13 14L-3 1', 5.6) + s('M-13 14L-3 1', 3, BARK) + s('M-3 1Q-4 -8 3 -7', 2.4) + `<g transform="translate(7 -6)">${Array.from({ length: 8 }, (_, i) => `<path d="M-2.600 -6L0 -11L2.600 -6Z" fill="${INK}" transform="rotate(${i * 45})"/>`).join('')}`
    + `<circle r="6.500" fill="${STEEL}" stroke="${INK}" stroke-width="1.8"/>${dot(-2, -2, 1.6, '#fff')}</g>`,
  flare: s('M-13 -3L-6 -10M-10 3L-7 0', 1.6, '#a3906b') + `<g transform="rotate(38)">${edged('M-4.500 1L-3.500 -9L0 -17L3.500 -9L4.500 1Z', STEEL, 1.800)}${s('M0 -12V-1', 1.100)}${s('M0 2V9', 5.400)}${s('M0 2V9', 2.800, WINE)}<circle cy="13" r="3" fill="none" stroke="${INK}" stroke-width="2.200"/></g>`,
  blast: s('M-12 15L5 -7', 5.6) + s('M-12 15L5 -7', 3, BARK) + edged('M-1 -6Q-6 -12 -2 -17Q1 -13 4 -14Q3 -19 8 -20Q8 -16 14 -15Q18 -5 10 5Q8 -3 -1 -6Z', '#e8742c', 1.800)
    + f('M4 -8Q5 -13 11 -12Q13 -6 10 -1Q8 -6 4 -8Z', '#ffd84d') + s('M-9 11L-5 13', 2, WINE),
  key: [[-10, -5], [-5, -10], [-3, -3]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.600" fill="none" stroke="${INK}" stroke-width="4.200"/><circle cx="${x}" cy="${y}" r="3.600" fill="none" stroke="${GOLD}" stroke-width="1.800"/>`).join('')
    + s('M0 0L13 13M7 7L11 3M10.500 10.500L14 7', 4.2) + s('M0 0L13 13M7 7L11 3M10.500 10.500L14 7', 1.8, GOLD),
  treasure: edged('M-5 -7Q-16 2 -13 11Q-11 15 0 15T13 11Q16 2 5 -7Z', '#b98a55') + edged('M-5 -7L-9 -14L-3 -12L0 -15L3 -12L9 -14L5 -7Z', '#b98a55', 1.8) + s('M-5.500 -7H5.500', 2.6, WINE)
    + `<circle cy="5" r="5.500" fill="${GOLD}" stroke="${INK}" stroke-width="1.600"/>` + s('M0 2.500V7.500M-2.500 5H2.500', 1.5),
  chart: edged('M-14 9L-16 -7L-8 0L0 -13L8 0L16 -7L14 9Z', GOLD) + box(-14, 9, 28, 5, GOLD, `rx="1" stroke="${INK}" stroke-width="1.800"`) + dot(0, 3.500, 3) + dot(0, 3.500, 1.9, RED)
    + [[-16, -8], [0, -13], [16, -8]].map(([x, y]) => dot(x, y, 2.6) + dot(x, y, 1.3, PARCHMENT)).join('') + dot(-8, 5, 1.6, WATER) + dot(8, 5, 1.6, WATER),
};

// ---------- the backs, and the plate behind an item ----------

const plate = box(-22, -22, 44, 44, PARCHMENT, `rx="4" stroke="${BARK}" stroke-width="2.4"`);
const sprig = `${s('M0 11V-3', 1.8, GOLD)}${leaf(0, -1, 0, GOLD, 0.95)}${leaf(0, 4, -58, GOLD, 0.85)}${leaf(0, 4, 58, GOLD, 0.85)}`;
const tokenBack = `<path d="${HEX}" fill="${WINE}" stroke="${INK}" stroke-width="2.2"/>
  <path d="M0 -19L16.500 -9.500V9.500L0 19L-16.500 9.500V-9.500Z" fill="none" stroke="${GOLD}" stroke-width="1.400"/>${sprig}`;
const vine = `<g>${s('M-46 46Q-40 20 -45 0T-38 -40Q-20 -47 0 -43', 2.4, BARK)}${[[-43, 28, 60], [-44, 14, -40], [-45, 0, 70], [-43, -14, -50], [-41, -28, 70], [-34, -42, 160], [-20, -45, 170], [-8, -44, 30]].map(([x, y, t], i) => leaf(x, y, t, i % 2 ? MOSS : LEAF, 1.15)).join('')}</g>`;
const tileBack = `<rect x="-50" y="-50" width="100" height="100" rx="4" fill="url(#fantasy-bricks)"/>
  <path d="M-27 41V-6A27 27 0 0 1 27 -6V41Z" fill="${STONE}" stroke="${INK}" stroke-width="2"/>
  <path d="M-20 41V-6A20 20 0 0 1 20 -6V41Z" fill="${BARK}" stroke="${INK}" stroke-width="2"/>${s('M-10 -22V40M0 -26V40M10 -22V40', 1.2)}
  ${s('M-19 2H10M-19 27H10', 4, INK)}<circle cx="12" cy="15" r="4" fill="none" stroke="${GOLD}" stroke-width="2.200"/>
  ${s('M-26 8H-21M-26 24H-21M26 8H21M26 24H21M0 -33V-27M-18 -26L-14 -21M18 -26L14 -21', 1.4)}${vine}<g transform="rotate(180)">${branch(0, -34, -34)}</g>
  <rect x="-49" y="-49" width="98" height="98" rx="4" fill="none" stroke="${INK}" stroke-width="2"/>`;

// ---------- pawns: a cloak and the hero's own headgear ----------

const signs = {
  surveyor: 'M0 -6L1.700 -1.700L6 0L1.700 1.700L0 6L-1.700 1.700L-6 0L-1.700 -1.700Z',
  gambler: 'M-5.500 3Q-4 1 -4 -2A4 4 0 0 1 4 -2Q4 1 5.500 3ZM0 5.800h.1',
  diver: 'M-5 5Q-6 -5 5 -5Q6 5 -5 5L1.500 -1.500',
  bellringer: 'M0 -6V6M-4.500 -1.500H4.500',
  stoker: 'M-3 -5L-5 5M1 -6L-1 6M5 -5L3 5',
  tinker: 'M-6 -4H6Q5 0 1.500 0V3L4 5H-4L-1.500 3V0Q-5 0 -6 -4Z',
};
const skins = { surveyor: '#ecc8a4', gambler: '#c78c5e', diver: '#7d5038', bellringer: '#e2b48c', stoker: '#f0c9a8', tinker: '#a56f4b' };
const caps = {
  surveyor: (c) => edged('M-11 -9Q0 -13 11 -9Q5 -10 4 -13L2 -21L-4 -13Q-5 -10 -11 -9Z', c, 1.8) + f('M-4 -4Q0 -2 4 -4Q3 4 0 6Q-3 4 -4 -4Z', '#fff'),
  gambler: (c) => edged('M-7 -7Q-8 -14 -14 -10Q-10 -20 0 -14Q10 -20 14 -10Q8 -14 7 -7Q0 -11 -7 -7Z', c, 1.8) + dot(-14, -9, 2.2) + dot(-14, -9, 1.2, GOLD) + dot(14, -9, 2.2) + dot(14, -9, 1.2, GOLD),
  diver: (c) => edged('M-8 0Q-11 -14 1 -18Q10 -13 8 0L5 -4Q5 -11 0 -11T-5 -4Z', c, 1.8),
  bellringer: (c) => s('M1 -14Q8 -21 11 -12', 3.4, WINE) + edged('M-7.500 -2V-9A7.500 7.500 0 0 1 7.500 -9V-2L0 2Z', STEEL, 1.8) + s('M-4.500 -8H4.500', 2.6) + s('M0 -7V-1', 1.4),
  stoker: () => edged('M-7 -2L-12 -7L-8 -10L-9 -17L-3 -14L1 -20L4 -14L10 -16L8 -10L12 -7L7 -2Q7 -10 0 -10T-7 -2Z', '#a5401f', 1.8) + s('M-4 -5L-2 -4M4 -5L2 -4', 1.6, WINE),
  tinker: (c) => edged('M-6.500 -6Q-7 4 0 6T6.500 -6Q3 -3 0 -4T-6.500 -6Z', '#4a3022', 1.6) + edged('M-7 -8Q-6 -15 0 -15T7 -8Z', c, 1.8),
};
const pawn = (id, color) => `<ellipse cy="16" rx="13" ry="3.600" fill="${INK}" opacity=".45"/>
  ${edged('M-12 15Q-12 0 0 -2Q12 0 12 15Q0 18 -12 15Z', color)}<circle cy="-7" r="6.500" fill="${skins[id]}" stroke="${INK}" stroke-width="1.800"/>${dot(-2.3, -7, 0.9)}${dot(2.3, -7, 0.9)}
  ${caps[id](color)}<g transform="translate(0 9.500) scale(.72)">${s(signs[id], 2.6)}</g>`;

// ---------- two leather sacks, and the gauntlet that reaches in ----------

const sack = (cloth, dark, emblem) => ({
  back: `<path d="M-22 -14Q-14 -22 0 -21T22 -14Q12 -7 0 -7T-22 -14Z" fill="${dark}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
  front: `${edged('M-23 -15Q-12 -8 0 -8T23 -15Q18 -5 24 4Q31 21 19 24Q0 27 -19 24Q-31 21 -24 4Q-18 -5 -23 -15Z', cloth)}${s('M-19.500 -4Q0 3 19.500 -4', 4.6)}${s('M-19.500 -4Q0 3 19.500 -4', 2.4, GOLD)}
    ${s('M14 -2Q19 4 16 11M14 -2Q12 5 13 9', 2, GOLD)}${s('M-14 3Q-19 12 -15 20M9 18Q14 18 18 14', 1.2)}${emblem}`,
});
const bags = {
  tiles: sack('#8a6238', '#3d2917', `<g transform="translate(-1 11)">${box(-8, -8, 16, 16, STONE, `rx="1.500" stroke="${INK}" stroke-width="1.600"`)}${s('M0 -8V8M-8 0H8', 4, PARCHMENT)}</g>`),
  tokens: sack(WINE, '#3f1412', `<g transform="translate(-1 12) scale(.75)">${sprig}</g>`),
};

const fingers = 'M-6 -10L-7 3M-2 -10L-2.500 6M2 -10L2.500 6M6 -10L7 3M-7 -13L-12 -4';
const glove = `${box(-6, -46, 12, 18, WINE, `stroke="${INK}" stroke-width="2"`)}${edged('M-13 -34H13L9 -24H-9Z', STEEL)}${s('M-12 -31H12', 1.6, GOLD)}
  ${s(fingers, 7.4)}${edged('M-9 -25H9L10 -12L5 -7H-5L-10 -12Z', '#aab3bc')}${s(fingers, 4.2, STEEL)}
  ${s('M-9 -19H9M-9.500 -14H9.500', 1.4)}${s('M-8.500 -3H-5M-4 -1H-0.800M0.800 -1H4M5 -3H8.500M-8 -5L-11.500 -8', 1.3)}${[-5, 0, 5].map((x) => dot(x, -22, 1.2, GOLD)).join('')}`;

// ---------- portraits, 120 x 150: a hero in a castle window ----------

const e2 = (d, color) => edged(d, color, 2.4);
const hair = { gambler: '#3a2417', diver: '#241712' };
const costume = {
  surveyor: (c) => `${e2('M29 53Q60 38 91 53Q76 54 73 43L68 11L47 41Q44 54 29 53Z', c)}${s('M46 44Q60 38 73 44', 3.6, GOLD)}<g transform="translate(62 30) scale(.8)">${f(signs.surveyor, GOLD)}</g>
    ${e2('M44 64Q42 100 60 117Q78 100 76 64Q70 73 60 70Q50 73 44 64Z', '#f2efe6')}${s('M53 82Q55 96 60 104M67 82Q65 94 63 98', 1.4, '#a9a59a')}${s('M55 75H65', 1.8)}${s('M49 54L56 55M71 54L64 55', 2.6, '#f2efe6')}`,
  gambler: (c) => `${e2('M43 52Q38 32 22 44Q28 20 48 26Q56 14 60 14Q64 14 72 26Q92 20 98 44Q82 32 77 52Q60 42 43 52Z', c)}${f('M60 14Q64 14 72 26Q92 20 98 44Q82 32 77 52Q68 47 60 47Z', '#f2d06b')}${s('M43 52Q60 42 77 52M60 15V46', 2.2)}
    ${[[22, 46], [98, 46], [60, 13]].map(([x, y]) => dot(x, y, 5.2) + dot(x, y, 3.4, GOLD)).join('')}${s('M51 68Q60 78 69 67', 2.2)}${dot(49, 66, 2.4, '#d9695f')}${dot(71, 66, 2.4, '#d9695f')}
    ${e2('M36 98L46 92H74L84 98L77 112L68 101L60 114L52 101L43 112Z', '#f2d06b')}`,
  diver: (c) => `${s('M92 112L103 72M99 114L112 78', 2.6, BARK)}${f('M99 82L99 66L107 62L107 78ZM107 88L108 73L117 70L116 84Z', PARCHMENT)}<path d="M46 52Q60 40 74 52L72 46Q60 38 48 46Z" fill="${hair.diver}"/>
    ${e2('M34 92Q28 34 62 22Q92 34 86 92L73 96Q80 78 77 60Q75 43 60 42T43 60Q40 78 47 96Z', c)}${s('M55 70H65', 1.8)}${s('M48 100L60 106L72 100', 3, BARK)}${leaf(60, 112, 0, GOLD, 0.8)}`,
  bellringer: (c) => `${s('M62 26Q82 6 95 34Q88 26 80 30', 8, INK)}${s('M62 26Q82 6 95 34Q88 26 80 30', 4.6, WINE)}${e2('M39 56Q34 96 60 100Q86 96 81 56H75Q78 80 60 80Q42 80 45 56Z', '#8c949c')}${s('M43 74L47 78M42 82L49 86M52 85L57 90M63 90L68 85M71 86L78 82M73 78L77 74', 1.6)}
    ${e2('M39 60V48Q39 26 60 26T81 48V60L75 52H45Z', STEEL)}${e2('M40 44Q60 32 80 44L77 34Q60 22 43 34Z', '#e6ebef')}${s('M60 27V50', 2.4, GOLD)}${s('M55 70H65', 1.8)}${s('M24 118Q34 104 46 106M96 118Q86 104 74 106', 2.2)}`,
  stoker: () => `${e2('M41 88L34 78L38 68L30 58L38 50L32 38L44 38L46 24L56 33L64 20L70 33L83 27L80 40L91 44L83 54L90 64L82 72L85 84L77 88Q80 64 74 52Q60 42 46 52Q40 64 43 88Z', '#a5401f')}
    ${e2('M46 68Q48 88 60 92Q72 88 74 68Q66 74 60 72Q54 74 46 68Z', '#b84b26')}${s('M55 77H65', 2)}${s('M50 62L56 65M70 62L64 65', 2.6, WINE)}${s('M49 53L57 56M71 53L63 56', 2.6)}
    ${e2('M22 116Q26 98 44 98L60 110L76 98Q94 98 98 116L88 112L82 120L72 114L60 122L48 114L38 120L32 112Z', '#8f7350')}`,
  tinker: (c) => `${s('M96 122L106 84', 6.4)}${s('M96 122L106 84', 3.6, BARK)}${e2('M92 70L119 77L116 90L89 83Z', '#7d868e')}${e2('M43 60Q38 96 60 104Q82 96 77 60Q71 71 60 68Q49 71 43 60Z', '#4a3022')}${s('M54 74Q60 71 66 74', 2.2, '#e0a184')}${s('M51 84Q53 92 57 96M69 84Q67 92 63 96', 1.4, '#7a5a45')}
    ${e2('M42 52Q42 30 60 30T78 52Q60 44 42 52Z', c)}${e2('M77 48L88 44L86 54Z', c)}${s('M49 55H57M63 55H71', 2.4)}${e2('M44 104H76L80 152H40Z', '#6b4a30')}`,
};
const window = `<rect width="120" height="150" fill="url(#fantasy-sky)"/>${f('M12 104V66H16V60H20V66H25V60H29V66H33V84H44V78H48V84H53V104ZM86 104V56L94 42L102 56V104Z', '#76705f')}${f('M0 104Q30 88 62 100T120 94V150H0Z', '#57663a')}
  <path d="M0 0H120V150H108V58A48 48 0 0 0 12 58V150H0Z" fill="url(#fantasy-bricks)" stroke="${INK}" stroke-width="1.600"/><path d="M12 150V58A48 48 0 0 1 108 58V150" fill="none" stroke="${STONE}" stroke-width="5"/>
  <path d="M15 150V58A45 45 0 0 1 105 58V150" fill="none" stroke="${INK}" stroke-width="1.400"/>`;
const creeper = [[5, 128, 60], [9, 112, -30], [5, 96, 70], [9, 80, -40], [6, 64, 50], [10, 46, -30], [15, 31, 60], [25, 18, 20], [38, 9, 80]].map(([x, y, t], i) => leaf(x, y, t, i % 2 ? MOSS : LEAF, 1.1)).join('');
const portrait = (id, color) => `${window}${s('M6 150Q12 120 6 96T10 46Q18 16 48 7', 2, BARK)}${creeper}
  ${e2('M18 152V124Q20 101 46 95L52 87H68L74 95Q100 101 102 124V152Z', color)}${e2('M53 74V90Q60 96 67 90V74Z', skins[id])}
  <ellipse cx="60" cy="60" rx="16.500" ry="19" fill="${skins[id]}" stroke="${INK}" stroke-width="2.400"/>${dot(53.500, 60, 2.1)}${dot(66.500, 60, 2.1)}${s('M60 61L58.500 66H61', 1.4, '#00000066')}
  ${costume[id](color)}<path d="M46 118H74V131Q72 143 60 149Q48 143 46 131Z" fill="${color}" stroke="${INK}" stroke-width="2.400" stroke-linejoin="round"/><g transform="translate(60 131) scale(1.250)">${s(signs[id], 2.2)}</g>`;

export const art = { defs, tile, enemies, token, items, plate, tokenBack, tileBack, pawn, portrait, bags, glove };
