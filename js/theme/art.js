// Pictures of every piece in the current theme. An entry in the theme's images replaces its drawing.
import { theme } from './theme.js';
import { ABILITY_ICONS } from './abilities.js';

const image = (id, size) => theme.images[id]
  && `<image href="${theme.images[id]}" x="${-size / 2}" y="${-size / 2}" width="${size}" height="${size}"/>`;

// File names in ASSETS.md use the words from the game, the code uses its own ids.
const FILES = { chamber: 'room', spring: 'healing-spot' };

export function tileArt(card) {
  const file = FILES[card.kind] ?? card.kind;
  return image(`${file}-${card.shape}`, 100) || image(file, 100) || theme.art.tile(card);
}
export const itemArt = (id) => image(id === 'vault' ? 'chest' : id, 40) || theme.art.items[id] || '';
// A token on the map is always a hexagon: an enemy, or a chest.
export const tokenArt = (id, strength) => theme.art.token(id === 'vault'
  ? `<g transform="scale(.86)">${itemArt('vault')}</g>` : image(id, 36) || theme.art.enemies[id], strength);
export const pawnArt = (id) => image(`${id}-pawn`, 34) || theme.art.pawn(id, theme.explorers[id].color);
// 120 x 150, and 24 x 24 around 0,0.
export const portraitArt = (id) => (theme.images[`${id}-portrait`]
  ? `<image href="${theme.images[`${id}-portrait`]}" width="120" height="150" preserveAspectRatio="xMidYMid slice"/>`
  : theme.art.portrait(id, theme.explorers[id].color));
export const abilityArt = (id, i) => image(`${id}-ability-${i + 1}`, 24)
  || `<path d="${ABILITY_ICONS[id][i]}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
export const tileBackArt = () => image('tile-back', 100) || theme.art.tileBack;
export const tokenBackArt = () => image('token-back', 46) || theme.art.tokenBack;

// ---------- loose pieces, as whole pictures that can fly over the table ----------

const picture = (box, art) => `<svg viewBox="${box}" aria-hidden="true">${art}</svg>`;
export const tokenPicture = (id, strength) => picture('-26 -27 52 52', tokenArt(id, strength));
export const tokenBackPicture = () => picture('-26 -27 52 52', tokenBackArt());
export const tilePicture = (card) => picture('-51 -51 102 102', tileArt(card));
export const tileBackPicture = () => picture('-51 -51 102 102', tileBackArt());
export const itemPicture = (id) => picture('-24 -24 48 48', theme.art.plate + itemArt(id));

// A little scene in someone else's colours: what a theme looks like before you pick it.
export const sampleArt = ({ art, explorers }) => `<g transform="translate(-50 0)">${art.tile({ shape: 'cross', kind: 'corridor' })}</g>
  <g transform="translate(50 0)">${art.tile({ shape: 'straight', kind: 'chamber' })}</g>
  <g transform="translate(50 0) scale(1.25)">${art.token(art.enemies['tide-engine'], 10)}</g>
  <g transform="translate(-50 0) scale(1.5)">${art.pawn('surveyor', explorers.surveyor.color)}</g>`;
