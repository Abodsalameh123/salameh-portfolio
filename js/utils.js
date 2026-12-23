/**
 * js/utils.js
 * Small helpers shared by several files.
 */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** localStorage can throw (private mode, blocked cookies), so wrap it. */
export const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* ignore */
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};

/** Escapes text before putting it inside an HTML string. */
export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

/** Returns the URL if it is a normal web/relative URL, otherwise ''. */
export function safeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  try {
    const parsed = new URL(url, window.location.href);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol) ? url : '';
  } catch {
    return '';
  }
}

export function debounce(callback, wait = 150) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => callback(...args), wait);
  };
}

/** Small message at the bottom of the screen (screen readers announce it too). */
let toastTimer;
export function showToast(message, { type = 'info', duration = 3600 } = {}) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.dataset.type = type;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), duration);
}

/** Shows the static robot illustration (used when WebGL or Three.js is unavailable). */
export function showRobotFallback(container) {
  if (!container || container.querySelector('.robot-fallback')) return;
  const image = document.createElement('img');
  image.className = 'robot-fallback';
  image.src = 'assets/images/robot/robot-fallback.svg';
  image.alt = '';
  image.width = 320;
  image.height = 380;
  image.decoding = 'async';
  container.appendChild(image);
  container.classList.add('has-fallback');
}
