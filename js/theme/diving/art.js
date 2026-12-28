// The diving theme: a sunken observatory in brass and sea green. Tiles are 100 x 100,
// tokens and items about 40 x 40, all centred on 0,0.
import { arms, HEX } from '../shapes.js';

const INK = '#0b2027';
const ROCK = '#17424b';
const BRASS = '#c79a4b';
const FLOOR = '#ece4d0';
const WATER = '#4fb3bf';


const contours = [[-34, -34], [34, -34], [34, 34], [-34, 34]].map(([x, y]) =>
  `<path d="M${x - 8} ${y - 3}q8 -7 16 0M${x - 8} ${y + 4}q8 -7 16 0"/>`).join('');

function tile({ shape, kind }) {
  const hub = kind === 'chamber' ? 34 : kind === 'corridor' ? 13 : 20;
  let extra = '';
  if (kind === 'chamber') {
    extra = `<circle r="27" fill="none" stroke="${BRASS}" stroke-width="1" stroke-dasharray="2 4"/>`;
  }
  if (kind === 'spring') {
    extra = `<circle r="15" fill="${WATER}"/><circle r="10" fill="none" stroke="${FLOOR}" stroke-width="1.6"/>
      <circle r="5" fill="none" stroke="${FLOOR}" stroke-width="1.6"/>`;
  }
  if (kind === 'gate') {
    const ticks = Array.from({ length: 12 }, (_, i) => `<path d="M0 -17v4" transform="rotate(${i * 30})"/>`).join('');
    extra = `<circle r="17" fill="${INK}"/><circle r="11" fill="none" stroke="${BRASS}" stroke-width="2"/>
      <g stroke="${BRASS}" stroke-width="1.6">${ticks}</g>
      <path d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill="${FLOOR}"/>`;
  }
  return `<rect x="-50" y="-50" width="100" height="100" rx="5" fill="${ROCK}"/>
    <g fill="none" stroke="#2b616b" stroke-width="1.4" stroke-linecap="round">${contours}</g>
    <g fill="${BRASS}">${arms(shape, 14)}<circle r="${hub + 2}"/></g>
    <g fill="${FLOOR}">${arms(shape, 11.5)}<circle r="${hub}"/></g>${extra}
    <rect x="-49.5" y="-49.5" width="99" height="99" rx="5" fill="none" stroke="${INK}"/>`;
}

// ---------- tokens ----------

const s = (d, w = 2.4) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const f = (d, c = INK) => `<path d="${d}" fill="${c}"/>`;
const dot = (x, y, r, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

const enemies = {
  'rust-moth': f('M-1 -2L-15 -11L-13 3L-3 5Z', '#b4552d') + f('M1 -2L15 -11L13 3L3 5Z', '#b4552d')
    + f('M-2 5L-10 12L-1 10Z', '#8c3f20') + f('M2 5L10 12L1 10Z', '#8c3f20') + s('M0 -6V11', 3.4) + s('M-1 -7L-5 -14M1 -7L5 -14', 1.5),
  'lens-crab': dot(0, 1, 9) + dot(0, 1, 6.5, WATER) + dot(-2, -1, 1.8, FLOOR)
    + s('M-9 -2L-15 -8L-11 -13M9 -2L15 -8L11 -13M-8 6L-14 9M8 6L14 9M-6 9L-10 14M6 9L10 14', 2),
  'ink-eel': s('M-13 9C-4 15 0 6 -5 1S-4 -13 5 -9S11 2 6 6', 6) + dot(6, 6, 4.6) + dot(7.5, 7, 1.4, FLOOR),
  lockwarden: s('M-6 -3V-8a6 6 0 0 1 12 0V-3', 3) + `<rect x="-11" y="-4" width="22" height="15" rx="2" fill="${INK}"/>`
    + dot(0, 2, 3.2, BRASS) + f('M-1.4 3h2.8l1 5h-4.8Z', BRASS) + s('M-7 11v4M7 11v4', 3),
  'brass-heron': s('M-2 7C-9 4 4 -2 0 -10', 3) + f('M0 -13L13 -9L0 -8Z') + dot(0, -10.5, 3)
    + f('M-13 5Q-3 0 7 6Q-1 12 -13 5Z', '#8a6424') + s('M-3 9V16M2 9V16', 1.6),
  'tide-engine': Array.from({ length: 8 }, (_, i) => `<rect x="-3" y="-15" width="6" height="8" fill="${INK}" transform="rotate(${i * 45})"/>`).join('')
    + dot(0, 0, 11) + `<path d="M-7 1q3.5 -4 7 0t7 0M-7 -4q3.5 -4 7 0t7 0M-7 6q3.5 -4 7 0t7 0" fill="none" stroke="${WATER}" stroke-width="1.8"/>`,
  'drowned-astronomer': dot(0, 2, 11) + dot(0, 2, 7.5, '#8ccbd1') + s('M-3 0L-1 2M-1 0L-3 2M3 0L5 2M5 0L3 2M-3 6h6', 1.4)
    + f('M-13 -6H13L3 -9L0 -17L-3 -9Z', '#3a4f86') + s('M-10 13H10', 3),
  'great-orrery': `<g fill="none" stroke="${INK}" stroke-width="1.6"><ellipse rx="16" ry="6"/><ellipse rx="16" ry="6" transform="rotate(60)"/><ellipse rx="16" ry="6" transform="rotate(120)"/></g>`
    + dot(0, 0, 5, '#d9583f') + dot(16, 0, 2.6) + dot(-8, -13.8, 2.6) + dot(-8, 13.8, 2.6),
};
const tiers = (n) => (n >= 12 ? '#f0b8a4' : n >= 10 ? '#e8c27a' : n >= 8 ? '#d8d3a3' : '#c6dccb');

function token(face, strength) { // a chest has no strength
  const badge = `<g transform="translate(16 -17)"><circle r="8.5" fill="${INK}"/>
    <text y="4" text-anchor="middle" font-size="11" font-weight="700" fill="${FLOOR}">${strength}</text></g>`;
  return `<path d="${HEX}" fill="${tiers(strength)}" stroke="${INK}" stroke-width="2"/>${face}${strength ? badge : ''}`;
}

const items = {
  // A diver's sea chest: riveted metal with a porthole for a lock.
  vault: `<path d="M-15 -2V-6Q-15 -13 -8 -13H8Q15 -13 15 -6V-2Z" fill="#3b8794" stroke="${INK}" stroke-width="2"/>
    <rect x="-16" y="-2" width="32" height="15" rx="2" fill="#2c6b77" stroke="${INK}" stroke-width="2"/>
    <path d="M-10 -13V13M10 -13V13" stroke="${BRASS}" stroke-width="3"/>`
    + dot(0, 1, 6) + dot(0, 1, 4.2, BRASS) + dot(0, 0, 1.4) + s('M0 0V3', 1.6),
  'tool-1': s('M-8 9L5 -4', 5) + s('M3 -12A7 7 0 1 0 12 -3', 4),
  'tool-2': s('M-10 13L4 -8', 3) + s('M4 -8Q8 -16 13 -10T8 -3', 3) + s('M4 -8L1 -15', 3),
  'tool-3': f('M-13 -8H2V3H-13Z') + f('M2 -7L15 -2.5L2 2Z', '#a9772c') + s('M-9 3L-11 13', 5) + s('M6 -5L7 0M10 -4L10.500 -1', 1.2),
  flare: s('M-8 13L1 -1', 5) + Array.from({ length: 7 }, (_, i) => `<path d="M0 -4V-10" stroke="#d9583f" stroke-width="2.4" stroke-linecap="round" transform="translate(4 -5) rotate(${i * 51})"/>`).join(''),
  blast: s('M-13 14L7 -7', 3.4) + f('M4 -11L16 -16L11 -4Z', '#d9583f') + s('M4 -11L16 -16L11 -4', 1.6) + s('M0 -7L1 -1L7 0', 2.2)
    + `<path d="M-13 14Q-16 6 -10 4T-9 -6" fill="none" stroke="#2f7f8c" stroke-width="2.4" stroke-linecap="round"/>`,
  key: `<circle cx="-6" cy="-5" r="6" fill="none" stroke="${INK}" stroke-width="3.4"/>` + s('M-2 -1L11 11M7 7L11 3M3 4L6 1', 3.2),
  treasure: f('M0 -13L12 -3L0 14L-12 -3Z', '#2f9c95') + f('M0 -13L5 -3L0 14L-5 -3Z', '#7fd6cd') + s('M-12 -3H12M0 -13L12 -3L0 14L-12 -3Z', 1.6),
  chart: `<rect x="-14" y="-11" width="28" height="22" rx="2" fill="#2b3f73" stroke="${INK}" stroke-width="2"/>
    <path d="M-9 5L-3 -5L4 1L10 -6" fill="none" stroke="#f3d489" stroke-width="1.400"/>` + [[-9, 5], [-3, -5], [4, 1], [10, -6]].map(([x, y]) => dot(x, y, 2, '#f3d489')).join(''),
};
const plate = `<rect x="-22" y="-22" width="44" height="44" rx="8" fill="${FLOOR}" stroke="${INK}" stroke-width="2"/>`;
const tokenBack = `<path d="${HEX}" fill="#245a66" stroke="${INK}" stroke-width="2"/>
  <path d="M0 -18L15.500 -9V9L0 18L-15.500 9V-9Z" fill="none" stroke="${BRASS}" stroke-width="1.4"/>
  <path d="M-9 -3q4.500 -5 9 0t9 0M-9 4q4.500 -5 9 0t9 0" fill="none" stroke="${FLOOR}" stroke-width="2" stroke-linecap="round"/>`;
const tileBack = `<rect x="-50" y="-50" width="100" height="100" rx="5" fill="#245a66"/>
  <rect x="-43" y="-43" width="86" height="86" rx="3" fill="none" stroke="${BRASS}" stroke-width="2"/>
  <circle r="28" fill="none" stroke="${BRASS}" stroke-width="2"/><circle r="22" fill="none" stroke="${BRASS}" stroke-width="1" stroke-dasharray="2 5"/>
  <path d="M-5 -14H5L9 -8V8L5 14H-5L-9 8V-8ZM-3 -14a3 3 0 0 1 6 0" fill="${FLOOR}" stroke="${INK}" stroke-width="2"/>
  <path d="M0 -40V-32M0 40V32M-40 0H-32M40 0H32" stroke="${BRASS}" stroke-width="3" stroke-linecap="round"/>`;

// ---------- explorers: a lantern with the explorer's own sign ----------

const signs = {
  surveyor: 'M-6 6L0 -7L6 6M-4 2H4',
  gambler: 'M-5 -5H5V5H-5ZM-2 -2h.1M2 2h.1',
  diver: 'M-7 -3q3.500 -4 7 0t7 0M-7 3q3.500 -4 7 0t7 0',
  bellringer: 'M-6 4Q-4 3 -4 -2A4 4 0 0 1 4 -2Q4 3 6 4ZM0 7h.1',
  stoker: 'M0 7Q-7 4 -3 -2Q-1 0 0 -7Q7 1 4 5Q3 7 0 7Z',
  tinker: 'M0 -7V7M-6 -3.500L6 3.500M-6 3.500L6 -3.500',
};
function pawn(id, color) {
  return `<ellipse cy="15" rx="9" ry="3" fill="#0b202766"/>
    <path d="M-4 -15a4 4 0 0 1 8 0" fill="none" stroke="${INK}" stroke-width="2"/>
    <path d="M-7 -14H7L11 -7V8L7 14H-7L-11 8V-7Z" fill="${color}" stroke="${INK}" stroke-width="2"/>
    <path d="${signs[id]}" fill="none" stroke="${INK}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`;
}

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

// ---------- portraits, 120 x 150: an explorer in the sunken hall, holding their own lantern ----------

const skins = { surveyor: '#d9a57a', gambler: '#f0cbaa', diver: '#8a5a3c', bellringer: '#c98f66', stoker: '#6d4630', tinker: '#e3b48f' };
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
const portrait = (id, color) => `<rect width="120" height="150" fill="#1f5a66"/><path d="M20 0H48L10 150H-30ZM74 0H96L82 150H50Z" fill="#8fd6d8" opacity=".13"/>
  <path d="M-6 118V88A34 34 0 0 1 48 88V118Z" fill="#164650"/><path d="M14 62L30 58V88H14Z" fill="#1f5a66"/><path d="M84 118V56H94V118ZM102 118V70H112V118Z" fill="#164650"/><path d="M0 112Q60 102 120 114V150H0Z" fill="#103841"/>
  <g fill="none" stroke="#8fd6d8" stroke-width="1.4" opacity=".6"><circle cx="100" cy="34" r="4"/><circle cx="107" cy="22" r="2.500"/><circle cx="12" cy="30" r="3"/></g>
  <path d="M22 152V120Q22 96 46 92L53 86H67L74 92Q98 96 98 120V152Z" fill="${color}" ${edge}/><path d="M53 74V88Q60 95 67 88V74Z" fill="${skins[id]}" ${edge}/>
  <path d="M47 92L60 112L73 92" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M60 112V150M36 122V150M84 122V150" stroke="${INK}" stroke-width="1.8" opacity=".5"/>
  <ellipse cx="60" cy="59" rx="16" ry="18" fill="${skins[id]}" ${edge}/><circle cx="53.500" cy="59" r="2" fill="${INK}"/><circle cx="66.500" cy="59" r="2" fill="${INK}"/><path d="M55 69Q60 72 65 69" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
  ${headwear[id]()}<circle cx="80" cy="121" r="22" fill="#ffe2a0" opacity=".22"/><g transform="translate(80 124)">${pawn(id, color)}</g><circle cx="80" cy="107" r="5.500" fill="${skins[id]}" ${edge}/>`;

export const art = { tile, enemies, token, items, plate, tokenBack, tileBack, pawn, portrait, bags, glove };
