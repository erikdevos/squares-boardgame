// The look of the game: names, texts, drawings and colours. The rules know nothing about it, so you
// can switch at any moment. A new theme is a folder like diving/, an entry here and a block in css/themes.css.
import { shallowReactive } from '../../vendor/vue.esm-browser.prod.js';
import { fantasy } from './fantasy/texts.js';
import { tomb } from './tomb/texts.js';
import { station } from './station/texts.js';
import { diving } from './diving/texts.js';
import { neon } from './neon/texts.js';
import { dev } from './dev/texts.js';

// The first one is the default.
export const THEMES = [fantasy, tomb, station, diving, neon, dev];
const KEY = 'lanternfall-theme-2';

export const theme = shallowReactive({ ...THEMES[0] });

export function useTheme(id) {
  Object.assign(theme, THEMES.find((t) => t.id === id) ?? THEMES[0]);
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme.id;
  document.title = theme.title;
  try { localStorage.setItem(KEY, theme.id); } catch { /* private window: the choice lasts until you close it */ }
}

const remembered = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
if (typeof document !== 'undefined') useTheme(remembered());

export const itemId = (item) => (item.type === 'tool' ? `tool-${item.value}` : item.type);
