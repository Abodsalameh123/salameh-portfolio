/**
 * js/language.js
 * English / Arabic switching, including right-to-left layout.
 *
 * How it works:
 *  - Text in the HTML uses data-i18n="key" and is filled from js/data/translations.js
 *  - Attributes use data-i18n-aria-label, data-i18n-title, data-i18n-alt, data-i18n-placeholder
 *  - data-site="name|email|phone|location|summary" is filled from js/data/site.js
 *  - After a language change an event is dispatched so other modules can re-render.
 */
import { translations } from './data/translations.js';
import { site, STORAGE_KEYS } from './data/site.js';
import { $, $$, storage } from './utils.js';

let currentLanguage = 'en';

export const LANGUAGE_EVENT = 'portfolio:languagechange';
export const getLanguage = () => currentLanguage;

function lookup(dictionary, path) {
  return path.split('.').reduce((node, key) => (node && node[key] !== undefined ? node[key] : undefined), dictionary);
}

/** Translate a key. Falls back to English, then to the key itself. */
export function t(path, variables) {
  let value = lookup(translations[currentLanguage], path);
  if (value === undefined) value = lookup(translations.en, path);
  if (value === undefined) return path;
  if (variables && typeof value === 'string') {
    return value.replace(/\{(\w+)\}/g, (match, name) => (name in variables ? variables[name] : match));
  }
  return value;
}

/** Choose the right language from a { en, ar } object (plain strings pass through). */
export function pick(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  return value[currentLanguage] ?? value.en ?? '';
}

const SITE_TEXT = {
  name: () => pick(site.name),
  email: () => site.email,
  phone: () => site.phoneDisplay,
  location: () => pick(site.location),
  summary: () => pick(site.summary),
};

const TRANSLATED_ATTRIBUTES = ['aria-label', 'title', 'alt', 'placeholder'];

/** Fills all translatable text and attributes inside `root`. */
export function translateDocument(root = document) {
  $$('[data-i18n]', root).forEach((element) => {
    const value = t(element.dataset.i18n);
    if (typeof value === 'string') element.textContent = value;
  });
  TRANSLATED_ATTRIBUTES.forEach((attribute) => {
    $$(`[data-i18n-${attribute}]`, root).forEach((element) => {
      element.setAttribute(attribute, t(element.getAttribute(`data-i18n-${attribute}`)));
    });
  });
  $$('[data-site]', root).forEach((element) => {
    const getter = SITE_TEXT[element.dataset.site];
    if (getter) element.textContent = getter();
  });
}

export function setLanguage(language, { persist = true } = {}) {
  currentLanguage = language === 'ar' ? 'ar' : 'en';
  const html = document.documentElement;
  html.lang = currentLanguage;
  html.dir = currentLanguage === 'ar' ? 'rtl' : 'ltr';
  if (persist) storage.set(STORAGE_KEYS.language, currentLanguage);

  translateDocument();

  // Page title and description for search engines / browser tabs
  document.title = t('meta.title');
  $('meta[name="description"]')?.setAttribute('content', t('meta.description'));
  $('meta[property="og:title"]')?.setAttribute('content', t('meta.title'));

  $$('[data-lang-option]').forEach((option) => {
    option.classList.toggle('is-active', option.dataset.langOption === currentLanguage);
  });

  window.dispatchEvent(new CustomEvent(LANGUAGE_EVENT, { detail: { language: currentLanguage } }));
}

export function initLanguage() {
  const saved = storage.get(STORAGE_KEYS.language);
  setLanguage(saved === 'ar' ? 'ar' : 'en', { persist: false });
  $$('[data-lang-toggle]').forEach((button) => {
    button.addEventListener('click', () => setLanguage(currentLanguage === 'en' ? 'ar' : 'en'));
  });
}
