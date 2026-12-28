// Geometry of the map: exits, neighbours and legal rotations.
export const DIRS = [
  { dx: 0, dy: -1, name: 'up' },
  { dx: 1, dy: 0, name: 'right' },
  { dx: 0, dy: 1, name: 'down' },
  { dx: -1, dy: 0, name: 'left' },
];
const MASKS = { straight: 0b0101, corner: 0b0011, t: 0b1011, cross: 0b1111 };

export const key = (x, y) => `${x},${y}`;
export const opposite = (dir) => (dir + 2) % 4;

// Bit n is set when the tile has an exit towards DIRS[n]. rot counts quarter turns clockwise.
export function exits(shape, rot = 0) {
  const mask = MASKS[shape];
  return ((mask << rot) | (mask >> (4 - rot))) & 15;
}
export const hasExit = (tile, dir) => (exits(tile.shape, tile.rot) & (1 << dir)) !== 0;
export const tileAt = (state, x, y) => state.tiles[key(x, y)];

export function neighbours(x, y) {
  return DIRS.map((d, dir) => ({ x: x + d.dx, y: y + d.dy, dir }));
}

// Exits that lead to a cell without a tile.
export function countOpenExits(tiles) {
  let open = 0;
  for (const tile of Object.values(tiles)) {
    for (const n of neighbours(tile.x, tile.y)) {
      if (hasExit(tile, n.dir) && !tiles[key(n.x, n.y)]) open++;
    }
  }
  return open;
}

// Rotations that connect through at least one of the sides in entryMask.
// With keepOpen, rotations that would seal the whole map are left out.
export function rotationsFor(state, card, x, y, entryMask, keepOpen) {
  const seen = new Set();
  const result = [];
  for (let rot = 0; rot < 4; rot++) {
    const mask = exits(card.shape, rot);
    if (seen.has(mask) || !(mask & entryMask)) continue;
    seen.add(mask);
    if (keepOpen) {
      const tiles = { ...state.tiles, [key(x, y)]: { ...card, x, y, rot } };
      if (countOpenExits(tiles) === 0) continue;
    }
    result.push(rot);
  }
  return result;
}

// Every empty cell where this card can be laid against the map, with the rotations that fit.
export function spotsFor(state, card, keepOpen) {
  const entries = new Map();
  for (const tile of Object.values(state.tiles)) {
    for (const n of neighbours(tile.x, tile.y)) {
      if (!hasExit(tile, n.dir) || state.tiles[key(n.x, n.y)]) continue;
      const cell = entries.get(key(n.x, n.y)) ?? { x: n.x, y: n.y, mask: 0 };
      cell.mask |= 1 << opposite(n.dir);
      entries.set(key(n.x, n.y), cell);
    }
  }
  return [...entries.values()]
    .map(({ x, y, mask }) => ({ x, y, rotations: rotationsFor(state, card, x, y, mask, keepOpen) }))
    .filter((spot) => spot.rotations.length);
}
