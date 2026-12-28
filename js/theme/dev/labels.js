// What a piece does, read from the rules, so the labels stay right when the numbers change.
import { GUARDIANS, SINGLE_USE, POINTS } from '../../data/rules.js';

// Two short lines per kind of loot: [what, how much].
const loot = ({ type, value }) => {
  if (type === 'tool') return ['TOOL', `+${value}`];
  if (type in SINGLE_USE) return ['ONCE', `+${SINGLE_USE[type]}`];
  if (type === 'key') return ['KEY', ''];
  if (type === 'treasure') return ['CHEST', `${POINTS.treasure}`];
  return ['BOSS', `${POINTS.chart}`];
};
export const ENEMY_LABELS = Object.fromEntries(Object.entries(GUARDIANS)
  .map(([id, g]) => [id, [...loot(g.loot), g.givesStatic ? 'CURSE' : '']]));

const names = { TOOL: 'tool', ONCE: 'single use', KEY: 'key', CHEST: 'loot chest' };
export const ENEMY_NAMES = Object.fromEntries(Object.entries(GUARDIANS).map(([id, g]) => {
  const [what, amount] = loot(g.loot);
  return [id, g.boss ? 'Final boss' : `Enemy (${names[what]}${amount.startsWith('+') ? ` ${amount}` : ''}${g.givesStatic ? ', curse' : ''})`];
}));
