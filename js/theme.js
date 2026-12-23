/**
 * js/theme.js
 * Light / dark mode. First visit follows the visitor's system setting;
 * after that their choice is remembered in localStorage.
 */
import { STORAGE_KEYS } from './data/site.js';
import { $, $$, storage } from './utils.js';
import { t, LANGUAGE_EVENT } from './language.js';

export const THEME_EVENT = 'portfolio:themechange';
const THEME_COLORS = { light: '#ffffff', dark: '#070b17' };

export const getTheme = () => document.documentElement.dataset.theme || 'light';

function systemTheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function updateToggleLabels() {
  const label = getTheme() === 'dark' ? t('nav.switchToLight') : t('nav.switchToDark');
  $$('[data-theme-toggle]').forEach((button) => {
    button.setAttribute('aria-label', label);
    button.setAttribute('title', label);
  });
}

export function setTheme(theme, { persist = true, animate = true } = {}) {
  const html = document.documentElement;
  if (animate) {
    html.classList.add('theme-transition');
    window.setTimeout(() => html.classList.remove('theme-transition'), 450);
  }
  html.dataset.theme = theme;
  if (persist) storage.set(STORAGE_KEYS.theme, theme);
  $('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
  updateToggleLabels();
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme } }));
}

export function initTheme() {
  const saved = storage.get(STORAGE_KEYS.theme);
  setTheme(saved === 'dark' || saved === 'light' ? saved : systemTheme(), { persist: false, animate: false });

  $$('[data-theme-toggle]').forEach((button) => {
    button.addEventListener('click', () => setTheme(getTheme() === 'dark' ? 'light' : 'dark'));
  });

  // If the visitor never chose a theme, follow system changes live.
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (!storage.get(STORAGE_KEYS.theme)) setTheme(systemTheme(), { persist: false });
  });

  window.addEventListener(LANGUAGE_EVENT, updateToggleLabels);
}
