// Outlines every theme shares, so a tile or token always has the same size and the same exits.
import { exits, DIRS } from '../engine/board.js';

// The paths of a tile, from the middle to each exit. half is half the width of the path.
export function arms(shape, half) {
  const mask = exits(shape);
  return DIRS.map((d, i) => {
    if (!(mask & (1 << i))) return '';
    const x = d.dx === 0 ? -half : Math.min(0, d.dx * 50);
    const y = d.dy === 0 ? -half : Math.min(0, d.dy * 50);
    return `<rect x="${x}" y="${y}" width="${d.dx === 0 ? half * 2 : 50}" height="${d.dy === 0 ? half * 2 : 50}"/>`;
  }).join('');
}

export const HEX = 'M0 -23L20 -11.5V11.5L0 23L-20 11.5V-11.5Z';
export const circle = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
export const fill = (d, color) => `<path d="${d}" fill="${color}"/>`;
export const line = (d, color, w = 2.4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// The same pens in a theme's own ink: lines, fills, dots, outlined shapes and boxes.
export const pens = (INK) => ({
  s: (d, w, color = INK) => line(d, color, w),
  f: (d, color = INK) => fill(d, color),
  dot: (x, y, r, color = INK) => circle(x, y, r, color),
  edged: (d, color, w = 2) => `<path d="${d}" fill="${color}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`,
  box: (x, y, w, h, color, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" ${extra}/>`,
});
