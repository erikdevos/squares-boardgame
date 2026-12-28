// The diving theme: a sunken observatory in brass and sea green, overgrown with coral and kelp.
// Tiles are 100 x 100, tokens and items about 40 x 40, all centred on 0,0.
import { arms, HEX, pens } from '../shapes.js';

const INK = '#0b2027';
const ROCK = '#17424b';
const BRASS = '#d6a344';
const FLOOR = '#ece4d0';
const WATER = '#4fb3bf';
const GLASS = '#bfe6ea';
const STEEL = '#b9cbc9';
const COPPER = '#bd6a3a';
const CORAL = '#e2664a';
const PINK = '#ee9a8b';
const KELP = '#6d9c4a';
const WOOD = '#a06a3c';
const NAVY = '#34498a';
const LIGHT = '#ffe39a';

const { s, f, dot, edged, box } = pens(INK);
const around = (n, art) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i})">${art}</g>`).join('');
const mirror = (art) => art + `<g transform="scale(-1 1)">${art}</g>`;
const at = (x, y, art, size = 1) => `<g transform="translate(${x} ${y}) scale(${size})">${art}</g>`;
const both = (d, w, color) => s(d, w + 2.6) + s(d, w, color); // a coloured line with an ink edge

// Rock and floor repeat every 50 and 25, so they run on from one tile to the next.
const defs = `<pattern id="diving-rock" width="50" height="50" patternUnits="userSpaceOnUse">
    ${box(0, 0, 50, 50, ROCK)}${f('M3 4Q14 -1 24 5Q27 15 19 21Q8 24 3 17ZM29 9Q41 3 48 11Q50 22 41 26Q29 24 27 17ZM7 28Q18 23 26 30Q29 41 20 47Q8 48 4 39ZM31 32Q42 28 48 36Q48 46 38 48Q29 44 31 32Z', '#1f525c')}${s('M8 8Q14 4 20 8M33 13Q39 9 44 13M10 32Q16 28 22 32M35 36Q40 33 45 37', 1.3, '#2f6f7a')}</pattern>
  <pattern id="diving-floor" width="25" height="25" patternUnits="userSpaceOnUse">
    ${box(0, 0, 25, 25, FLOOR)}${s('M0 0A12.500 12.500 0 0 0 25 0M-12.500 12.500A12.500 12.500 0 0 0 12.500 12.500A12.500 12.500 0 0 0 37.500 12.500', 0.9, '#cfc3a4')}</pattern>
  <linearGradient id="diving-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f98a4"/><stop offset=".55" stop-color="#1f6470"/><stop offset="1" stop-color="#103841"/></linearGradient>
  <radialGradient id="diving-glow"><stop offset="0" stop-color="${LIGHT}"/><stop offset="1" stop-color="${LIGHT}" stop-opacity="0"/></radialGradient>`;

// ---------- small sea life for the corners ----------

const kelp = both('M-3 9Q-7 3 -3 -2T-4 -10', 2.2, KELP) + both('M4 9Q8 4 4 0T6 -6', 2.2, '#4d7d3c');
const coral = both('M0 9V-1M0 3Q-7 2 -7 -6M0 0Q6 -1 6 -8M-7 -2L-11 -5M6 -4L10 -6', 2.6, CORAL);
const bubbles = [[-4, 4, 4], [4, -2, 3], [-2, -8, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${GLASS}" fill-opacity=".25" stroke="${GLASS}" stroke-width="1.200"/>`).join('');
const starfish = `<path d="M0 -8L2.200 -2.700L8 -2.500L3.500 1.200L5 7L0 3.700L-5 7L-3.500 1.200L-8 -2.500L-2.200 -2.700Z" fill="${BRASS}" stroke="${INK}" stroke-width="1.600" stroke-linejoin="round"/>` + dot(0, 0, 1.1, '#8a6424');

function tile({ shape, kind }) {
  const hub = { chamber: 34, corridor: 11.5, spring: 21, gate: 21 }[kind];
  const ring = (r) => `<circle r="${r}"/>`;
  let extra = '';
  if (kind === 'chamber') { // a mosaic with a compass star
    extra = `<circle r="26" fill="#2c7a86" stroke="${INK}" stroke-width="1.400"/><circle r="23.500" fill="none" stroke="${BRASS}" stroke-width="2"/>${around(8, dot(0, -29.8, 1.5, BRASS))}
      ${around(4, `<path d="M0 -20L4 -4H-4Z" fill="${FLOOR}"/><path d="M0 -20V0L-4 -4Z" fill="${BRASS}"/>`)}${around(4, f('M9 -9L3 -4L4 -3Z', GLASS))}`;
  }
  if (kind === 'spring') { // a warm spring with bubbles
    extra = `<circle r="18.500" fill="${BRASS}" stroke="${INK}" stroke-width="1.600"/>${around(8, dot(0, -16.2, 1.1))}<circle r="13.800" fill="${WATER}" stroke="${INK}" stroke-width="1.400"/>
      ${s('M-8 3q4 -4 8 0t8 0', 1.8, '#eafcff')}${[[-4, -4, 2.6], [3, -7, 1.8], [5, -1, 1.3]].map(([x, y, r]) => dot(x, y, r, '#eafcff')).join('')}${s('M-5 8q2.500 -2.500 5 0t5 0', 1.6, '#eafcff')}`;
  }
  if (kind === 'gate') { // a pressure door with a wheel
    extra = `<circle r="18.500" fill="${BRASS}" stroke="${INK}" stroke-width="1.600"/>${around(12, dot(0, -16, 1.2))}<circle r="13" fill="${INK}"/>
      ${around(6, s('M0 -3V-10', 2, BRASS))}<circle r="9" fill="none" stroke="${BRASS}" stroke-width="2.200"/><circle r="4" fill="${LIGHT}" stroke="${INK}" stroke-width="1.400"/>`;
  }
  return `<rect x="-50" y="-50" width="100" height="100" rx="5" fill="url(#diving-rock)"/>${at(-37, -36, kelp, 0.95)}${at(37, -36, bubbles)}${at(37, 36, coral, 0.95)}${at(-37, 37, starfish)}
    <g fill="${INK}">${arms(shape, 16)}${ring(hub + 4)}</g>
    <g fill="${BRASS}">${arms(shape, 14.8)}${ring(hub + 2.8)}</g>
    <g fill="${INK}">${arms(shape, 12.3)}${ring(hub + 0.8)}</g>
    <g fill="url(#diving-floor)">${arms(shape, 11.5)}${ring(hub)}</g>${extra}
    <rect x="-49.500" y="-49.500" width="99" height="99" rx="5" fill="none" stroke="${INK}"/>`;
}

// ---------- tokens ----------

const enemies = {
  'rust-moth': mirror(edged('M-1 3Q-11 3 -11 12Q-5 17 0 8Z', '#8c3f20', 1.8) + edged('M-1 -3Q-8 -15 -17 -11Q-19 0 -13 4Q-6 6 -1 2Z', COPPER, 1.8) + dot(-11, -4, 3.6) + dot(-11, -4, 2.3, BRASS) + dot(-6, 9, 1.4, BRASS) + s('M-1 -9Q-4 -12 -5 -16', 1.7))
    + edged('M0 -10Q4 -8 3.500 -2L2.500 10L0 14L-2.500 10L-3.500 -2Q-4 -8 0 -10Z', STEEL, 1.8) + s('M-3 0H3M-3 4H3M-2 8H2', 1.3) + dot(-1.6, -6, 1.1, CORAL) + dot(1.6, -6, 1.1, CORAL),
  'lens-crab': mirror(both('M-9 4L-15 7L-16 12M-7 8L-11 12L-11 16M-8 -1L-13 -5', 2, CORAL) + edged('M-12 -5Q-19 -7 -16 -15L-13 -11L-9 -15Q-7 -8 -12 -5Z', CORAL, 1.7)) + edged('M0 -9Q12 -9 12 2Q11 12 0 13Q-11 12 -12 2Q-12 -9 0 -9Z', CORAL)
    + dot(0, 1, 8.4) + dot(0, 1, 7, BRASS) + dot(0, 1, 5.2) + dot(0, 1, 4.2, WATER) + dot(0, 1, 1.8) + dot(-1.8, -0.8, 1.2, '#fff'),
  'ink-eel': dot(-12, -8, 3, '#4b3d73') + dot(-15, -3, 1.6, '#4b3d73') + dot(14, 14, 1.6, '#4b3d73') + s('M-14 11C-4 17 0 7 -5 2S-5 -13 4 -10S9 1 7 5', 8.6) + s('M-14 11C-4 17 0 7 -5 2S-5 -13 4 -10S9 1 7 5', 5.6, '#7b62b5')
    + [[-9, 12.4], [-3.6, 7], [-7, -3], [-1, -10]].map(([x, y]) => dot(x, y, 1.1, '#cfc0f2')).join('') + edged('M1 5Q7 -1 15 5Q17 11 8 14Q0 12 1 5Z', '#7b62b5', 1.8) + dot(7, 6.6, 2.3, LIGHT) + dot(7.4, 6.8, 1.1) + s('M9 11.500L14 9', 1.4),
  lockwarden: both('M-6.500 -4V-8a6.500 6.500 0 0 1 13 0V-4', 3.4, STEEL) + both('M-12 3L-16 8M12 3L16 8M-6 13V16M6 13V16', 2.6, STEEL) + box(-12, -5, 24, 18, BRASS, `rx="4" stroke="${INK}" stroke-width="2"`) + s('M-9 -2.500L-3.500 -0.500M9 -2.500L3.500 -0.500', 2.2)
    + dot(-5.4, 2, 1.7, '#fff6d8') + dot(5.4, 2, 1.7, '#fff6d8') + dot(-5.2, 2.2, 0.9) + dot(5.2, 2.2, 0.9) + dot(0, 5, 2.7) + f('M-1.300 6h2.600l1 5h-4.600Z') + dot(-9.4, 10, 0.9, '#8a6424') + dot(9.4, 10, 0.9, '#8a6424'),
  'brass-heron': both('M-1 9L-3 13V17M4 9L5 13V17', 1.6, STEEL) + edged('M-9 6Q-6 -2 4 0L16 -3Q15 9 5 11Q-6 12 -9 6Z', BRASS) + s('M1 3Q6 6 12 2M0 6.500Q4 9 9 7', 1.4, '#8a6424') + both('M-5 6Q-11 0 -5 -4T-4 -11', 3.4, BRASS)
    + edged('M-6 -15L-18 -11L-6 -8.500Z', COPPER, 1.6) + dot(-4, -12, 4.4) + dot(-4, -12, 3, BRASS) + dot(-4.6, -12.4, 1.2) + s('M-1 -14L4 -17', 1.8) + dot(7, -2, 1.8) + s('M7 -2V-7M4 -7H10', 2),
  'tide-engine': both('M-9 -11V-17', 3, STEEL) + around(8, box(-3.4, -16, 6.8, 8, COPPER, `rx="1" stroke="${INK}" stroke-width="1.800"`)) + `<circle r="12.500" fill="${COPPER}" stroke="${INK}" stroke-width="2"/>${around(8, dot(0, -10.6, 0.9))}`
    + dot(0, 0, 8.6) + dot(0, 0, 7.2, '#1f6470') + f('M-7.200 2q3.600 -3 7.200 0t7.200 0A7.200 7.200 0 0 1 -7.200 2Z', WATER) + s('M-4.800 -3.800L-1.600 -2.200M4.800 -3.800L1.600 -2.200', 2.2, LIGHT),
  'drowned-astronomer': edged('M-14 16Q-13 6 0 6T14 16Z', NAVY, 1.8) + dot(0, 0, 8.6) + dot(0, 0, 7, '#9ad3cf') + mirror(dot(-2.8, -0.6, 1.8) + dot(-2.8, -0.6, 0.9, LIGHT)) + both('M-4 5Q-6 9 -4 13M0 5V14M4 5Q6 9 4 13', 1.8, KELP)
    + edged('M-13 -4Q0 -9 13 -4Q6 -9 3 -11Q0 -20 -9 -18Q-5 -14 -6 -9Q-8 -6 -13 -4Z', NAVY, 1.8) + s('M-6 -8.500Q0 -10.500 5 -9', 1.8, BRASS) + dot(-3, -14, 1.3, LIGHT) + edged('M-17 11L-9 7L-7 11L-15 15Z', BRASS, 1.5) + dot(9, 12, 1, LIGHT) + dot(11, 14.4, 0.7, LIGHT),
  'great-orrery': [0, 60, 120].map((a) => `<g transform="rotate(${a})" fill="none"><ellipse rx="17" ry="6.500" stroke="${INK}" stroke-width="4"/><ellipse rx="17" ry="6.500" stroke="${BRASS}" stroke-width="1.900"/></g>`).join('')
    + [[17, 0, 3, WATER], [-8.5, -14.7, 3.2, '#7b62b5'], [-8.5, 14.7, 2.8, KELP], [-17, 0, 2.2, FLOOR], [8.5, 14.7, 2.2, PINK]].map(([x, y, r, c]) => dot(x, y, r + 1.4) + dot(x, y, r, c)).join('')
    + around(10, f('M-2 -8L0 -11.500L2 -8Z')) + dot(0, 0, 8.4) + dot(0, 0, 7, CORAL) + edged('M-5.500 0Q0 -5 5.500 0Q0 5 -5.500 0Z', LIGHT, 1.4) + dot(0, 0, 1.9),
};
const tiers = (n) => (n >= 12 ? '#f2ab95' : n >= 10 ? '#efc27a' : n >= 8 ? '#dcd8a6' : '#bfe0d2');

function token(face, strength) { // a chest has no strength
  const badge = `<g transform="translate(16 -17)">${dot(0, 0, 9.2)}<circle r="7.200" fill="none" stroke="${BRASS}" stroke-width="1.200"/>
    <text y="3.900" text-anchor="middle" font-size="10.500" font-weight="700" fill="${FLOOR}">${strength}</text></g>`;
  return `<path d="${HEX}" fill="${tiers(strength)}" stroke="${INK}" stroke-width="2.200"/>
    <path d="M0 -20L17.400 -10V10L0 20L-17.400 10V-10Z" fill="none" stroke="#2c7a86" stroke-width="1.100"/>${face}${strength ? badge : ''}`;
}

const items = {
  // A diver's sea chest: riveted metal with a porthole for a lock.
  vault: edged('M-15 -2V-6Q-15 -13 -8 -13H8Q15 -13 15 -6V-2Z', '#4aa0ab') + box(-16, -2, 32, 15, '#2c7a86', `rx="2" stroke="${INK}" stroke-width="2"`) + both('M-10 -12V12M10 -12V12', 1.8, BRASS)
    + [-8, 9].flatMap((y) => [-10, 10].map((x) => dot(x, y, 0.8))).join('') + dot(0, 1, 6.4) + dot(0, 1, 5, BRASS) + dot(0, 0, 1.5) + s('M0 0V3.500', 1.7),
  'tool-1': both('M-10 12L4 -3', 4.4, STEEL) + s('M-10 12L-5 6.600', 4.4, CORAL) + s('M-9.500 8.500L-6.500 11.200M-7 6L-4 8.700', 1.2) + `<g transform="translate(7 -7) rotate(45)">${edged('M-8 -2V-9H-3.600V-4H3.600V-9H8V-2Q7 5 2.500 6H-2.500Q-7 5 -8 -2Z', STEEL, 1.8)}${dot(0, 1.4, 1.5)}</g>`,
  'tool-2': both('M-12 15L2 -3', 3, WOOD) + both('M3 -5Q3 -16 11 -15T12 -5', 2.8, BRASS) + both('M3 -5L-3 -12', 2.4, BRASS) + s('M-1 -2L4 2', 3, CORAL) + s('M-10 10L-7 12.500', 1.4),
  'tool-3': edged('M-9 2H-2L-4 14H-12Z', WOOD, 1.8) + edged('M-15 -10H1V4H-15Z', CORAL) + box(1, -8, 4, 10, BRASS, `stroke="${INK}" stroke-width="1.700"`) + edged('M5 -7L18 -3L5 1Z', STEEL, 1.7) + s('M8 -5.500L9 -0.500M12 -4.500L12.600 -1.600', 1.4) + dot(-8, -3, 4) + dot(-8, -3, 2.8, FLOOR) + s('M-8 -3L-6.500 -4.500', 1.2),
  flare: both('M-10 14L0 1', 4.8, CORAL) + s('M-9.500 9L-5.500 12M-6 4.500L-2 7.500', 1.8, FLOOR) + `<g transform="translate(5 -6)">${around(8, f('M-1.800 -5L0 -11L1.800 -5Z', '#f08a3c'))}<circle r="6" fill="${LIGHT}" stroke="#f08a3c" stroke-width="1.800"/>${dot(0, 0, 2.6, '#fff')}</g>`,
  blast: both('M-11 7Q-17 12 -12 15T-3 13', 1.6, FLOOR) + both('M-12 12L7 -7', 2.8, STEEL) + `<g transform="translate(9 -9) rotate(45)">${edged('M0 -10L6.500 4L2 2V6H-2V2L-6.500 4Z', CORAL, 1.8)}${s('M0 -6V1', 1.2, PINK)}</g>` + s('M-5 2L-2 5', 2.8, BRASS),
  key: `<g transform="rotate(-42)"><circle cy="-8" r="5.600" fill="none" stroke="${INK}" stroke-width="6"/>${s('M0 -2V15M0 8H5.500M0 13.500H5.500', 6)}<circle cy="-8" r="5.600" fill="none" stroke="${BRASS}" stroke-width="3.200"/>${s('M0 -2V15M0 8H5.500M0 13.500H5.500', 3.2, BRASS)}${dot(0, -8, 1.8, CORAL)}${s('M-2.600 1.500H2.600', 1.8, COPPER)}</g>`,
  // A pearl in its shell.
  treasure: edged('M-14 1Q-16 -13 0 -15Q16 -13 14 1L4 4H-4Z', PINK) + s('M0 -14V2M-7 -12.500L-3 2M7 -12.500L3 2M-12.500 -7L-6 2M12.500 -7L6 2', 1.4, '#b8483f') + edged('M-15 3Q0 -2 15 3Q12 14 0 14T-15 3Z', CORAL) + s('M-9 8Q0 12 9 8', 1.4, '#a8402f') + dot(0, 1.5, 6) + dot(0, 1.5, 4.6, '#fdf6ea') + dot(-1.5, 0, 1.4, '#fff') + s('M2 4Q3.500 3 3.600 1.500', 1.1, '#cdbfae'),
  chart: box(-13, -11, 26, 22, NAVY, `stroke="${INK}" stroke-width="2"`) + mirror(box(-17, -13, 5, 26, BRASS, `rx="2.500" stroke="${INK}" stroke-width="1.800"`)) + `<path d="M-8 5L-3 -4L3 1L8 -5" fill="none" stroke="${WATER}" stroke-width="1.300"/>`
    + [[-8, 5, 1.7], [-3, -4, 2.1], [3, 1, 1.6], [8, -5, 2.3]].map(([x, y, r]) => dot(x, y, r, LIGHT)).join('') + f('M5 5a3 3 0 1 0 4 2.500a3.600 3.600 0 0 1 -4 -2.500Z', FLOOR) + dot(-8, -7, 0.8, '#fff') + dot(-1, 7, 0.8, '#fff'),
};

// ---------- the backs, and the plate behind an item ----------

const plate = box(-22, -22, 44, 44, FLOOR, `rx="8" stroke="#2c7a86" stroke-width="2.600"`);
const waves = (c) => s('M-9 -3q4.500 -5 9 0t9 0M-9 4q4.500 -5 9 0t9 0', 2.2, c);
const tokenBack = `<path d="${HEX}" fill="#245a66" stroke="${INK}" stroke-width="2.200"/>
  <path d="M0 -19L16.500 -9.500V9.500L0 19L-16.500 9.500V-9.500Z" fill="none" stroke="${BRASS}" stroke-width="1.400"/>${around(6, dot(0, -16, 1, BRASS))}${waves(FLOOR)}`;
// A lantern: every explorer carries one, with their own sign on the glass.
const lantern = (color, sign = '') => `${both('M-4 -14a4 4 0 0 1 8 0', 1.6, BRASS)}${edged('M-7 -13H7L11 -7V8L7 14H-7L-11 8V-7Z', color)}${s('M-6.500 -10.500H6.500M-6.500 11.500H6.500', 1.8, BRASS)}${sign}`;
const tileBack = `<rect x="-50" y="-50" width="100" height="100" rx="5" fill="url(#diving-rock)"/>${at(-38, -37, kelp, 0.9)}${at(38, -37, bubbles, 0.9)}${at(38, 37, coral, 0.9)}${at(-38, 38, starfish, 0.9)}
  <circle r="36" fill="${BRASS}" stroke="${INK}" stroke-width="2.400"/>${around(12, dot(0, -32, 1.8))}<circle r="28" fill="#103841" stroke="${INK}" stroke-width="2.400"/><circle r="27" fill="url(#diving-glow)" opacity=".8"/>
  ${s('M-22 12q5.500 -5 11 0t11 0t11 0t11 0M-18 19q4.500 -4 9 0t9 0t9 0t9 0', 1.8, WATER)}${lantern(LIGHT, f('M0 8Q-6 5 -3 -1Q-1 1 0 -6Q6 1 3.500 5Q2.500 8 0 8Z', '#f08a3c'))}
  <rect x="-49" y="-49" width="98" height="98" rx="5" fill="none" stroke="${INK}" stroke-width="2"/>`;

// ---------- pawns: a coat with the explorer's own sign, and what they wear on their head ----------

const signs = {
  surveyor: 'M-6 6L0 -7L6 6M-4 2H4',
  gambler: 'M-5 -5H5V5H-5ZM-2 -2h.1M2 2h.1',
  diver: 'M-7 -3q3.500 -4 7 0t7 0M-7 3q3.500 -4 7 0t7 0',
  bellringer: 'M-6 4Q-4 3 -4 -2A4 4 0 0 1 4 -2Q4 3 6 4ZM0 7h.1',
  stoker: 'M0 7Q-7 4 -3 -2Q-1 0 0 -7Q7 1 4 5Q3 7 0 7Z',
  tinker: 'M0 -7V7M-6 -3.500L6 3.500M-6 3.500L6 -3.500',
};
const skins = { surveyor: '#d9a57a', gambler: '#f0cbaa', diver: '#8a5a3c', bellringer: '#c98f66', stoker: '#6d4630', tinker: '#e3b48f' };
const caps = {
  surveyor: () => edged('M-6.500 -12Q-6 -20.500 0 -20.500T6.500 -12Z', '#8a5636', 1.7) + s('M-5.500 -14Q0 -12.500 5.500 -14', 1.8, BRASS) + edged('M-13 -11Q0 -15 13 -11Q0 -9.500 -13 -11Z', '#8a5636', 1.6),
  gambler: () => edged('M-6 -11L-7 -22H7L6 -11Z', '#4a3a59', 1.7) + s('M-6 -13H6', 2.4, CORAL) + s('M-10.500 -11H10.500', 3) + s('M-3 -4.200Q-1.500 -6 0 -4.700Q1.500 -6 3 -4.200', 1.5),
  diver: () => `<circle cy="-8" r="8.400" fill="none" stroke="${INK}" stroke-width="5.600"/><circle cy="-8" r="8.400" fill="none" stroke="${BRASS}" stroke-width="3"/>${[45, 135, 225, 315].map((a) => `<circle cy="-16.400" r=".9" fill="${INK}" transform="rotate(${a} 0 -8)"/>`).join('')}${s('M-3.500 -11.500Q-2 -13 0 -13', 1.3, '#fff')}`,
  bellringer: () => edged('M-9 3Q-12 -18 0 -19Q12 -18 9 3L5.500 0Q8 -12 0 -13T-5.500 0Z', '#5d7a2c', 1.7),
  stoker: () => edged('M-7 -9Q-7 -17 0 -17T7 -10L12 -8.500L7 -8H-7Z', '#6b5560', 1.7) + mirror(dot(-2.8, -6.6, 2.7) + dot(-2.8, -6.6, 1.6, GLASS)),
  tinker: () => dot(0, -17.5, 4) + dot(0, -17.5, 2.7, '#e4e1da') + edged('M-7 -5Q-10 -16 0 -16T7 -5Q5 -11 0 -11T-7 -5Z', '#e4e1da', 1.6) + `<circle cx="2.600" cy="-7" r="2.500" fill="${GLASS}" stroke="${BRASS}" stroke-width="1.300"/>`,
};
const sign = (id, w) => s(signs[id], w);
const pawn = (id, color) => `<ellipse cy="16" rx="13" ry="3.600" fill="${INK}" opacity=".45"/>${edged('M-12 15V7Q-11 -2 0 -2T12 7V15Q0 18 -12 15Z', color)}
  ${dot(0, -8, 7.6)}${dot(0, -8, 6, skins[id])}${dot(-2.2, -7.4, 0.9)}${dot(2.2, -7.4, 0.9)}${caps[id]()}${at(0, 8, sign(id, 2.8), 0.72)}`;

// ---------- the two bags, open at the top, and the glove that reaches in ----------

function bag(cloth, shade, emblem) {
  return {
    back: `<ellipse cy="-14" rx="21" ry="7" fill="${INK}" stroke="${shade}" stroke-width="4"/>`,
    front: `<path d="M-21 -14Q0 -4 21 -14Q32 8 25 21Q0 30 -25 21Q-32 8 -21 -14Z" fill="${cloth}" stroke="${INK}" stroke-width="2"/>
      <path d="M-20 -5Q-25 8 -20 18M20 -5Q25 8 20 18M-11 -6Q-13 0 -12 4M11 -6Q13 0 12 4" fill="none" stroke="${shade}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-22 -12Q0 -2 22 -12" fill="none" stroke="${BRASS}" stroke-width="3" stroke-linecap="round"/>${emblem}`,
  };
}
const bags = {
  tiles: bag('#8a5636', '#5d3821', `<rect x="-8" y="4" width="16" height="16" rx="2" fill="${ROCK}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M0 4V20M-8 12H8" stroke="${FLOOR}" stroke-width="4"/>`),
  tokens: bag('#2f7f8c', '#1d5460', `<path d="M0 2L9 7V17L0 22L-9 17V7Z" fill="${BRASS}" stroke="${INK}" stroke-width="1.6"/>
    <path d="M-5 12q2.500 -3 5 0t5 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`),
};

const fingers = 'M-6 -10L-7 3M-2 -10L-2.500 6M2 -10L2.500 6M6 -10L7 3M-7 -13L-12 -4';
const glove = `<path d="M-7 -46H7V-24H-7Z" fill="#c9d6d2" stroke="${INK}" stroke-width="2"/>
  <path d="M-7 -40H7M-7 -34H7" stroke="#3f9fc4" stroke-width="3"/>
  <path d="${fingers}" stroke="${INK}" stroke-width="7.400" stroke-linecap="round"/>
  <path d="M-9 -26H9V-11Q0 -5 -9 -11Z" fill="#e08a3c" stroke="${INK}" stroke-width="2"/>
  <path d="${fingers}" stroke="#e08a3c" stroke-width="4.200" stroke-linecap="round"/>
  <rect x="-10" y="-29" width="20" height="6" rx="2" fill="${BRASS}" stroke="${INK}" stroke-width="1.6"/>`;

// ---------- portraits, 120 x 150: an explorer at a porthole, holding their own lantern ----------

const edge = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`;
const headwear = {
  surveyor: () => `<path d="M43 44Q43 23 60 23T77 44Z" fill="#8a5636" ${edge}/><path d="M43 40Q60 46 77 40" fill="none" stroke="${BRASS}" stroke-width="4"/>
    <ellipse cx="60" cy="45" rx="31" ry="5.500" fill="#8a5636" ${edge}/>`,
  gambler: () => `<path d="M44 42L41 13H79L76 42Z" fill="#33283d" ${edge}/><path d="M43 34H77" stroke="#d9583f" stroke-width="5"/><path d="M34 43H86" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <path d="M50 69Q55 63 60 67Q65 63 70 69" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  diver: () => `<circle cx="60" cy="57" r="20" fill="#bfe6ea" opacity=".22"/><circle cx="60" cy="57" r="23" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="60" cy="57" r="23" fill="none" stroke="${BRASS}" stroke-width="8"/>
    ${[0, 60, 120, 180, 240, 300].map((a) => `<circle cx="60" cy="34" r="1.8" fill="${INK}" transform="rotate(${a} 60 57)"/>`).join('')}<path d="M48 48Q52 43 57 42" stroke="${FLOOR}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  bellringer: () => `<path d="M35 90Q28 31 60 27Q92 31 85 90L74 80Q81 49 60 45Q39 49 46 80Z" fill="#56702a" ${edge}/>`,
  stoker: () => `<path d="M41 47Q42 28 60 28T80 45L91 48Q90 52 82 51H41Z" fill="#54424a" ${edge}/><g fill="#bfe6ea55" stroke="${BRASS}" stroke-width="3"><circle cx="53" cy="59" r="6"/><circle cx="67" cy="59" r="6"/></g>`,
  tinker: () => `<circle cx="60" cy="27" r="9" fill="#d5d2cc" ${edge}/><path d="M42 60Q37 35 60 35T78 60Q73 47 60 47T42 60Z" fill="#d5d2cc" ${edge}/>
    <circle cx="67" cy="59" r="6.500" fill="#bfe6ea66" stroke="${BRASS}" stroke-width="3"/><path d="M73 62L80 70" stroke="${BRASS}" stroke-width="2.4"/>`,
};
const moods = { // eyebrows and mouth
  surveyor: 'M49 53Q53 50 57 53M63 52Q67 49 71 51M54 69Q60 74 66 68',
  gambler: 'M49 53L57 52M63 50L71 51M57 74Q61 76 65 73',
  diver: 'M50 52Q53 50 57 52M63 52Q67 50 70 52M54 68Q60 73 66 68',
  bellringer: 'M50 53Q53 51 57 53M63 53Q67 51 70 53M54 69Q60 73 66 69',
  stoker: 'M52 71Q61 76 68 69',
  tinker: 'M49 52Q53 50 57 53M55 70Q60 73 65 70',
};
const fish = (c) => edged('M-8 0Q-2 -6 6 0L11 -4V4L6 0Q-2 6 -8 0Z', c, 1.5) + dot(-4, -0.8, 0.9);
const porthole = `<rect width="120" height="150" fill="url(#diving-sea)"/>${f('M24 0H46L20 120H-12ZM74 0H92L82 120H56Z', '#c9f3f4').replace('/>', ' opacity=".16"/>')}
  ${f('M6 118V92A20 20 0 0 1 44 88V118ZM22 74L38 70V90H22ZM86 118V66H94V118ZM101 118V78H109V118ZM82 62H113V67H82Z', '#15505b')}${at(23, 62, fish('#f0b04a'), 0.95)}${at(98, 80, `<g transform="scale(-1 1)">${fish(PINK)}</g>`, 0.8)}
  ${both('M14 118Q8 104 15 94T12 76M106 118Q113 106 106 98T109 84', 3, KELP)}${at(96, 30, bubbles)}${at(20, 32, bubbles, 0.7)}
  <path d="M0 0H120V150H0ZM60 13A53 53 0 1 0 60.100 13Z" fill="url(#diving-rock)" fill-rule="evenodd"/><circle cx="60" cy="66" r="54" fill="none" stroke="${INK}" stroke-width="9"/><circle cx="60" cy="66" r="54" fill="none" stroke="${BRASS}" stroke-width="5.600"/>
  <g transform="translate(60 66)">${around(12, dot(0, -54, 1.5))}</g>${at(12, 12, starfish)}${at(108, 137, coral, 1.1)}${at(12, 137, kelp, 1.1)}`;
const portrait = (id, color) => `${porthole}<path d="M20 152V122Q20 98 46 93L53 87H67L74 93Q100 98 100 122V152Z" fill="${color}" ${edge}/><path d="M53 74V88Q60 95 67 88V74Z" fill="${skins[id]}" ${edge}/>
  ${edged('M46 92L38 101L52 118L60 107L68 118L82 101L74 92L60 109Z', FLOOR, 2.2)}${s('M60 110V150M34 124V150', 1.8)}${[122, 134, 146].map((y) => dot(53, y, 2.6) + dot(53, y, 1.4, BRASS)).join('')}
  <ellipse cx="60" cy="59" rx="16" ry="18" fill="${skins[id]}" ${edge}/>${dot(53.5, 59, 2)}${dot(66.5, 59, 2)}${s('M60 60L58.500 65H61', 1.4, '#00000066')}${s(moods[id], 2)}
  ${headwear[id]()}<circle cx="82" cy="123" r="26" fill="url(#diving-glow)" opacity=".75"/><g transform="translate(82 125)">${lantern(color, sign(id, 2.2))}</g><circle cx="82" cy="108" r="5.500" fill="${skins[id]}" ${edge}/>`;

export const art = { defs, tile, enemies, token, items, plate, tokenBack, tileBack, pawn, portrait, bags, glove };
