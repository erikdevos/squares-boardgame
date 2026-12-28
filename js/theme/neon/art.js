// The neon theme: a locked-down city at night in yellow, pink and cyan, with sunset gradients.
// Tiles are 100 x 100, tokens and items about 40 x 40, all centred on 0,0.
import { arms, HEX, circle, fill, line } from '../shapes.js';

const INK = '#120a2b';
const NIGHT = '#0d0822';
const ROAD = '#3a3084';
const CYAN = '#2ff3ff';
const PINK = '#ff4fa3';
const YELLOW = '#ffe600';
const ORANGE = '#ff8a3c';
const MINT = '#3dffb0';
const WHITE = '#f6f2ff';

// Gradients are defined once for the whole page and used by every drawing.
const steps = (...colors) => colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join('');
const down = (id, ...colors) => `<linearGradient id="neon-${id}" x1="0" y1="0" x2="0" y2="1">${steps(...colors)}</linearGradient>`;
const defs = `<radialGradient id="neon-block">${steps('#2c1a63', '#140c30')}</radialGradient>`
  + down('sun', YELLOW, ORANGE, PINK) + down('dusk', '#5a1f8f', '#1a0f45') + down('low', '#7dffe6', '#4f8dff')
  + down('mid', '#e6ff6b', '#22cfa0') + down('high', '#ffb3dc', '#a35cff') + down('boss', '#fff36b', '#ff9a3c', '#ff4f8f');

const s = (d, w, color = INK) => line(d, color, w);
const f = (d, color = INK) => fill(d, color);
const dot = (x, y, r, color = INK) => circle(x, y, r, color);
// Bright line on a dark edge, readable on a street and on a plate.
const glow = (d, color, w) => line(d, INK, w + 3) + line(d, color, w);
const box = (x, y, w, h, color, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" ${extra}/>`;

// ---------- tiles, drawn unrotated ----------

const eight = (r) => { // a room is an octagon
  const k = r * 0.414;
  return `M${-k} ${-r}H${k}L${r} ${-k}V${k}L${k} ${r}H${-k}L${-r} ${k}V${-k}Z`;
};
const windows = (x, y, color) => [0, 1, 2].map((i) => box(x + i * 5, y, 2.6, 2, color)).join('');
const roof = (x, y, inside) => `<g transform="translate(${x} ${y})">${box(-11, -11, 22, 22, NIGHT, 'rx="2" stroke="#7a35b5" stroke-width="1.2"')}${inside}</g>`;
const roofs = roof(-34, -34, windows(-6, -6, YELLOW) + windows(-6, 0, '#7a35b5') + windows(-6, 5, PINK))
  + roof(34, -34, `<circle r="6" fill="none" stroke="${CYAN}" stroke-width="1.4"/>` + dot(0, 0, 1.8, CYAN))
  + roof(34, 34, windows(-6, -6, '#7a35b5') + windows(-6, 0, CYAN) + windows(-6, 5, YELLOW))
  + roof(-34, 34, line('M-6 -5H6M-6 0H6M-6 5H2', PINK, 1.6));

function tile({ shape, kind }) {
  const room = kind === 'chamber';
  const hub = (r) => (room ? `<path d="${eight(r)}"/>` : `<circle r="${r}"/>`);
  const size = room ? 34 : kind === 'corridor' ? 13 : 20;
  let extra = '';
  if (room) extra = `<path d="${eight(28)}" fill="none" stroke="${PINK}" stroke-width="1.2" stroke-dasharray="7 4"/>`;
  if (kind === 'corridor') extra = dot(0, 0, 2.6, YELLOW);
  if (kind === 'spring') {
    extra = `<circle r="16" fill="#07363b" stroke="${MINT}" stroke-width="2"/>${f('M-3.5 -10H3.5V-3.500H10V3.500H3.500V10H-3.500V3.500H-10V-3.500H-3.500Z', MINT)}`;
  }
  if (kind === 'gate') {
    extra = `<circle r="17" fill="${NIGHT}" stroke="${YELLOW}" stroke-width="2.4"/>${line('M-7 -3L0 -10L7 -3M-7 3L0 10L7 3', YELLOW, 3)}`;
  }
  return `<rect x="-50" y="-50" width="100" height="100" rx="5" fill="url(#neon-block)"/>${roofs}
    <g fill="${CYAN}" opacity=".22">${arms(shape, 17)}${hub(size + 5)}</g>
    <g fill="${CYAN}">${arms(shape, 13.5)}${hub(size + 1.8)}</g>
    <g fill="${ROAD}">${arms(shape, 11.5)}${hub(size)}</g>
    <g fill="${YELLOW}" opacity=".5">${room ? '' : arms(shape, 0.6)}</g>${extra}
    <rect x="-49.5" y="-49.5" width="99" height="99" rx="5" fill="none" stroke="${NIGHT}"/>`;
}

// ---------- tokens: dark machines against a sunset ----------

const enemies = {
  'rust-moth': s('M-15 -10H-5M5 -10H15', 2.4) + s('M-10 -10V-4H10V-10', 2) + box(-10, -5, 20, 14, INK, 'rx="2"')
    + s('M-6 -1H2M-6 2.500H6M-6 6H-1', 1.8, YELLOW) + s('M-6 9L-8 14M6 9L8 14', 2),
  'lens-crab': s('M-8 1L-14 5L-13 13M8 1L14 5L13 13M-4 4L-6 13M4 4L6 13', 2.2) + f('M-10 4A10 11 0 0 1 10 4Z') + dot(0, -1, 5.4, WHITE)
    + dot(0, -1, 3.6, PINK) + dot(1.200, -2.200, 1.1, WHITE) + s('M0 -7V-13', 1.8) + dot(0, -13, 1.8),
  'ink-eel': dot(-12, 10, 2.6) + dot(-7, 12, 3.4) + dot(-1, 10, 4.2) + dot(3, 4, 4.8) + dot(0, -2, 5) + dot(-3, -9, 6.2)
    + dot(-5, -10, 1.7, MINT) + dot(0, -10.500, 1.7, MINT) + s('M-9 -14L-13 -16M2 -13L6 -16M8 2L12 0M7 7L11 9', 1.8),
  lockwarden: box(-10, -14, 20, 26, INK, 'rx="4"') + s('M-6 -8H6', 3.2, YELLOW) + box(-5, -1, 10, 6, WHITE, 'rx="1"') + s('M-3 2H3', 1.6)
    + s('M-10 -4L-14 1V7M10 -4L14 1V7', 2.6) + s('M-5 12V16M5 12V16', 3.4),
  'brass-heron': f('M-11 -7H3L6 4H-11Z') + box(-3, -4, 5, 4, YELLOW) + s('M1 -7L12 -15V-7', 2.2) + s('M12 -7q3 3 0 5t-3 -1', 1.8)
    + s('M-8 4L-12 10L-9 16M2 4L6 10L3 16', 2.6),
  'tide-engine': f('M-9 -8H6L10 1H-13Z') + s('M4 -6L14 -11', 3) + box(-15, 1, 30, 11, INK, 'rx="5.500"')
    + [-9, -3, 3, 9].map((x) => dot(x, 6.5, 2.3, ORANGE)).join('') + dot(-5, -10, 2.2, PINK) + dot(1, -10, 2.2, CYAN),
  'drowned-astronomer': f('M-14 15Q-13 4 0 4T14 15Z') + dot(0, -5, 8.4) + s('M-6 -6H6', 3, CYAN) + f('M-2.500 5H2.500L1.500 8L3 14L0 16L-3 14L-1.500 8Z', PINK)
    + s('M-9 -12L-13 -15M9 -12L13 -15', 1.8),
  'great-orrery': s('M0 -8V-17M7 -4L14 -9M7 4L14 9M0 8V17M-7 4L-14 9M-7 -4L-14 -9', 2.2) + [[0, -17], [14, -9], [14, 9], [0, 17], [-14, 9], [-14, -9]].map(([x, y]) => dot(x, y, 2.5)).join('')
    + dot(0, 0, 10) + `<ellipse rx="7.500" ry="4.800" fill="${WHITE}"/>` + dot(0, 0, 3.6, PINK) + dot(0, 0, 1.5),
};
const tiers = (n) => `url(#neon-${n >= 12 ? 'boss' : n >= 10 ? 'high' : n >= 8 ? 'mid' : 'low'})`;

function token(face, strength) { // a safe has no strength
  const badge = `<g transform="translate(16 -17)"><circle r="8.500" fill="${INK}" stroke="${YELLOW}" stroke-width="1.4"/>
    <text y="4" text-anchor="middle" font-size="11" font-weight="700" fill="${YELLOW}">${strength}</text></g>`;
  return `<path d="${HEX}" fill="${tiers(strength)}" stroke="${INK}" stroke-width="2.4"/>${face}${strength ? badge : ''}`;
}

const items = {
  vault: box(-16, -15, 32, 28, '#2c1f66', `rx="3" stroke="${INK}" stroke-width="2"`) + box(-12, -11, 24, 20, 'none', `rx="2" stroke="${PINK}" stroke-width="1.8"`)
    + dot(0, -1, 6, YELLOW) + s('M0 -5V3M-4 -1H4', 1.8) + s('M-10 14V16M10 14V16', 4),
  'tool-1': glow('M-10 12L2 -3', '#b9c4ff', 4) + glow('M2 -3L1 -9M2 -3L8 -4', '#b9c4ff', 2) + f('M8 -16L2 -7H7L5 -1L14 -10H9L12 -16Z', YELLOW),
  'tool-2': glow('M-3 4L12 -13', CYAN, 4.4) + line('M-2 3L11.500 -12.500', WHITE, 1.4) + glow('M-12 13L-5 6', PINK, 5) + glow('M-8 1L0 8', YELLOW, 2),
  'tool-3': glow('M-11 13L2 -2', '#b9c4ff', 4) + `<g transform="translate(5 -6) rotate(45)">${box(-12, -6.5, 24, 13, 'url(#neon-sun)', `rx="2" stroke="${INK}" stroke-width="2"`)}${s('M-5 -6V6M5 -6V6', 1.8)}</g>`,
  flare: box(-4, -13, 8, 7, WHITE, `stroke="${INK}" stroke-width="1.800"`) + s('M4 -11L12 -7L13 2', 2.4) + `<circle cy="4" r="10.500" fill="${MINT}" stroke="${INK}" stroke-width="2"/>` + f('M2 -4L-6 5H-1L-2 13L6 3H1Z'),
  blast: glow('M-13 14L1 -1', '#b9c4ff', 4) + `<path d="M-1 -3L6 -14L16 -16L14 -6L3 1Z" fill="${PINK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` + line('M4 -4L12 -12', WHITE, 1.8) + glow('M-4 -4L4 4', YELLOW, 2),
  key: `<g transform="rotate(-14)">${box(-14, -9, 28, 19, CYAN, `rx="3" stroke="${INK}" stroke-width="2"`)}${box(-14, -5, 28, 4, INK)}${box(-10, 2, 7, 5, YELLOW, 'rx="1"')}${s('M2 4.500H10', 1.8)}</g>`,
  treasure: `<path d="${eight(13)}" fill="${MINT}" stroke="${INK}" stroke-width="2"/><path d="${eight(8.5)}" fill="none" stroke="${INK}" stroke-width="1.6"/>` + s('M-3 -3V3M0 -3V3M3 -3V3', 1.8),
  chart: `<circle r="15" fill="url(#neon-sun)" stroke="${INK}" stroke-width="2"/><circle r="10" fill="none" stroke="${WHITE}" stroke-width="1" opacity=".8"/>` + dot(0, 0, 5) + dot(0, 0, 2.2, WHITE),
};

// ---------- the backs, and the plate behind an item ----------

const plate = box(-22, -22, 44, 44, '#2a1d5e', `rx="5" stroke="${CYAN}" stroke-width="1.6"`);
// A setting sun behind blinds.
const sun = (r) => `<circle r="${r}" fill="url(#neon-sun)"/>` + [0.15, 0.42, 0.7].map((k, i) => box(-r, r * k, r * 2, r * (0.08 + i * 0.04), '#2a1260')).join('');
const tokenBack = `<path d="${HEX}" fill="url(#neon-dusk)" stroke="${INK}" stroke-width="2.4"/>
  <path d="M0 -18.500L16 -9.200V9.200L0 18.500L-16 9.200V-9.200Z" fill="none" stroke="${CYAN}" stroke-width="1.4"/>${sun(9)}`;
const tileBack = `<rect x="-50" y="-50" width="100" height="100" rx="5" fill="url(#neon-dusk)"/>
  ${line('M-43 30H43M-43 38H43M0 26V43M-16 26L-24 43M16 26L24 43M-30 26L-43 38M30 26L43 38', PINK, 1)}
  <g transform="translate(0 -4)">${sun(27)}</g><rect x="-43" y="-43" width="86" height="86" rx="3" fill="none" stroke="${CYAN}" stroke-width="2"/>
  ${line('M-43 26H43', CYAN, 2)}`;

// ---------- pawns: a helmet and a jacket, with the character's own sign ----------

const signs = {
  surveyor: 'M-6 -5V5M6 -5V5M-3 0H3M1 -2.500L3.500 0L1 2.500',
  gambler: 'M0 -6L5 0L0 6L-5 0Z',
  diver: 'M-6 -4L-1 0L-6 4M0 -4L5 0L0 4',
  bellringer: 'M0 -1V6M-3 -3.500A4 4 0 0 1 3 -3.500M-6 -5A7.500 7.500 0 0 1 6 -5',
  stoker: 'M2 -6L-4 1H0L-2 6L4 -1H0Z',
  tinker: 'M-5 -3L0 -6L5 -3V3L0 6L-5 3ZM0 0h.1',
};
const pawn = (id, color) => `<ellipse cy="16" rx="12" ry="3.500" fill="${color}" opacity=".35"/>
  <path d="M-12 15V6Q-12 -2 -4 -2H4Q12 -2 12 6V15Z" fill="${color}" stroke="${INK}" stroke-width="2"/>
  <path d="M-7.500 -4V-9A7.500 7.500 0 0 1 7.500 -9V-4L4 -1H-4Z" fill="${INK}" stroke="${color}" stroke-width="1.8"/>
  ${line('M-4 -8H4', color, 2.6)}<g transform="translate(0 7) scale(.85)">${line(signs[id], INK, 2.2)}</g>`;

// ---------- two carrier bags with a light strip, and the robot hand that reaches in ----------

const bag = (cloth, trim, emblem) => ({
  back: `<path d="M-22 -14L-17 -21H17L22 -14L17 -8H-17Z" fill="${NIGHT}" stroke="${trim}" stroke-width="2.4" stroke-linejoin="round"/>`,
  front: `<path d="M-23 -14H23L27 17L20 24H-20L-27 17Z" fill="${cloth}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    ${line('M-23 -13H23', trim, 3)}${line('M-16 -12L-18 23M16 -12L18 23', INK, 3)}${line('M-24 12H24', trim, 1.2)}
    ${box(-20, -7, 5, 5, trim, 'rx="1"')}${box(15, -7, 5, 5, trim, 'rx="1"')}${emblem}`,
});
const bags = {
  tiles: bag('#4b2a8f', YELLOW, box(-9, -4, 18, 18, NIGHT, `rx="2" stroke="${YELLOW}" stroke-width="1.6"`) + line('M0 -3V13M-8 5H8', YELLOW, 4)),
  tokens: bag('#7a1f66', CYAN, `<path d="M0 -6L10 -0.500V10.500L0 16L-10 10.500V-0.500Z" fill="${NIGHT}" stroke="${CYAN}" stroke-width="1.6"/><g transform="translate(0 5)">${sun(5.5)}</g>`),
};

const fingers = 'M-6 -10L-7 3M-2 -10L-2.500 6M2 -10L2.500 6M6 -10L7 3M-7 -13L-12 -4';
const glove = `${box(-6, -46, 12, 20, '#8f9cd6', `stroke="${INK}" stroke-width="2"`)}${line('M-2.500 -45V-28M2.500 -45V-28', PINK, 1.8)}
  ${line(fingers, INK, 7.4)}<path d="M-9 -26H9L10 -12L5 -7H-5L-10 -12Z" fill="#dfe5ff" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
  ${line(fingers, '#dfe5ff', 4.2)}${[[-6.5, -4], [-2.2, -2], [2.2, -2], [6.5, -4]].map(([x, y]) => dot(x, y, 1.7, PINK)).join('')}
  ${dot(0, -17, 4, INK)}${dot(0, -17, 2.4, CYAN)}${box(-10, -30, 20, 5, YELLOW, `rx="1" stroke="${INK}" stroke-width="1.6"`)}`;

// ---------- portraits, 120 x 150: a character in front of the skyline ----------

const skins = { surveyor: '#c98f66', gambler: '#f0cbaa', diver: '#7a4d36', bellringer: '#d9a57a', stoker: '#e3b48f', tinker: '#9a6547' };
const edge = `stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"`;
const headwear = {
  surveyor: (c) => `<path d="M39 66V50Q39 28 60 28T81 50V66L73 79H47Z" fill="${INK}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>${line('M47 56H73', c, 7)}${line('M54 70H66', c, 2)}`,
  gambler: () => `<path d="M43 56Q36 30 63 31Q84 33 77 57Q75 43 58 45Q46 46 43 56Z" fill="${WHITE}" ${edge}/><path d="M45 54H58L56 63H48ZM62 54H75L72 63H64Z" fill="${INK}"/>${line('M58 56H62', INK, 2)}${line('M48 57L51 60M65 57L68 60', PINK, 1.8)}`,
  diver: (c) => `<path d="M42 48Q41 29 60 29T78 48Z" fill="${INK}" ${edge}/><path d="M74 42H95Q95 49 88 49H74Z" fill="${c}" ${edge}/>${line('M46 47H76', c, 3)}<path d="M44 66Q60 60 76 66L72 84H48Z" fill="${INK}" stroke="${c}" stroke-width="1.6"/>`,
  bellringer: (c) => `<path d="M43 52Q43 38 60 38T77 52Q60 44 43 52Z" fill="#3b2a78" ${edge}/>${line('M41 58A19.500 24 0 0 1 79 58', INK, 8)}${line('M41 58A19.500 24 0 0 1 79 58', c, 4)}
    <rect x="35" y="52" width="10" height="17" rx="4" fill="${c}" ${edge}/><rect x="75" y="52" width="10" height="17" rx="4" fill="${c}" ${edge}/>${line('M40 69Q42 78 54 76', c, 2.4)}`,
  stoker: (c) => `<path d="M42 54L36 34L48 39L51 19L62 35L74 18L74 37L86 32L78 54Q60 42 42 54Z" fill="${c}" ${edge}/>${line('M44 58H76', INK, 3)}${line('M68 64L65 69H70L67 74', YELLOW, 1.8)}`,
  tinker: (c) => `<path d="M43 54Q44 38 62 40L60 48Q48 47 43 54Z" fill="${INK}"/><circle cx="67" cy="58" r="8.500" fill="${INK}" stroke="${c}" stroke-width="2.4"/><circle cx="67" cy="58" r="3.400" fill="${CYAN}"/>${line('M75 54L80 46M70 41L78 45', c, 2)}`,
};
const tower = (x, y, w, color) => `<rect x="${x}" y="${y}" width="${w}" height="${152 - y}" fill="#150b38"/>` + [0, 1, 2, 3].map((i) => `<rect x="${x + 4 + (i % 2) * 6}" y="${y + 7 + i * 9}" width="3" height="3" fill="${color}"/>`).join('');
const portrait = (id, color) => `<rect width="120" height="150" fill="url(#neon-dusk)"/><g transform="translate(60 62)">${sun(44)}</g>
  ${tower(-2, 60, 20, YELLOW)}${tower(17, 82, 14, PINK)}${tower(91, 74, 14, CYAN)}${tower(104, 52, 18, PINK)}
  <path d="M20 152V121Q20 98 45 94L52 86H68L75 94Q100 98 100 121V152Z" fill="${color}" ${edge}/><path d="M53 74V90H67V74Z" fill="${skins[id]}" ${edge}/>
  <path d="M50 87L42 99L60 110L78 99L70 87L60 97Z" fill="${INK}"/>${line('M60 110V150M33 121V150M87 121V150', INK, 2)}
  <ellipse cx="60" cy="59" rx="16" ry="18" fill="${skins[id]}" ${edge}/><circle cx="53.500" cy="58" r="2" fill="${INK}"/><circle cx="66.500" cy="58" r="2" fill="${INK}"/>${line('M56 69H64', INK, 1.8)}
  ${headwear[id](color)}<circle cx="60" cy="129" r="13" fill="${color}" ${edge}/><g transform="translate(60 129) scale(1.250)">${line(signs[id], INK, 2.2)}</g>`;

export const art = { defs, tile, enemies, token, items, plate, tokenBack, tileBack, pawn, portrait, bags, glove };
