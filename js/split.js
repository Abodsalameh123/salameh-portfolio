/**
 * js/split.js
 * Splits a heading into words and (for left-to-right languages) single letters so
 * CSS can animate each piece. Arabic is only split into whole words, because
 * separating Arabic letters would break how they join together.
 */
import { escapeHtml } from './utils.js';

export function splitText(element) {
  const text = element.textContent.trim().replace(/\s+/g, ' ');
  if (!text) return element;

  const useLetters = document.documentElement.dir !== 'rtl';
  let letterIndex = 0;

  element.setAttribute('aria-label', text); // screen readers read the sentence, not the pieces
  element.innerHTML = text
    .split(' ')
    .map((word, wordIndex) => {
      let inner;
      if (useLetters) {
        inner = [...word].map((letter) => `<span class="char" style="--c: ${letterIndex++}">${escapeHtml(letter)}</span>`).join('');
      } else {
        inner = `<span class="word-inner" style="--w: ${wordIndex}">${escapeHtml(word)}</span>`;
      }
      return `<span class="word" aria-hidden="true">${inner}</span>`;
    })
    .join(' ') + (element.dataset.split === 'hero' ? '<i class="hero-name-caret" aria-hidden="true"></i>' : '');
  element.classList.toggle('is-chars', useLetters);
  return element;
}

/** Plain word spans (used for the scroll-scrubbed paragraph). */
export function splitWords(element) {
  const text = element.textContent.trim().replace(/\s+/g, ' ');
  if (!text) return [];
  element.innerHTML = text
    .split(' ')
    .map((word) => `<span class="sw">${escapeHtml(word)}</span>`)
    .join(' ');
  return Array.from(element.querySelectorAll('.sw'));
}
