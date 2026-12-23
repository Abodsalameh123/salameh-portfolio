/**
 * js/cursor.js
 * Desktop mouse effects (never on touch devices, never with "reduce motion"):
 *  - a custom cursor (dot + ring) that stretches with speed and shows labels like VIEW
 *  - magnetic buttons that lean toward the pointer
 *  - "liquid" button hover position, click ripple
 *  - a light glare that follows the mouse across cards
 */
import { prefersReducedMotion } from './utils.js';
import { LANGUAGE_EVENT } from './language.js';

const GLARE = '.project-card, .feature-card, .skill-card';

export function initCursorFx() {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!finePointer || prefersReducedMotion()) return;

  if (window.innerWidth >= 1024) {
    const dot = document.createElement('div');
    dot.className = 'cursor-dot';
    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    document.body.append(ring, dot);
    document.documentElement.classList.add('has-custom-cursor');

    const pointer = { x: -100, y: -100 };
    const ringPosition = { x: -100, y: -100 };
    let frameRunning = false;

    const showCursor = () => {
      if (pointer.x >= 0 && pointer.y >= 0) {
        dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;
        ring.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;
        dot.classList.add('is-visible');
        ring.classList.add('is-visible');
      }
      document.documentElement.classList.add('has-custom-cursor');
    };

    window.addEventListener(LANGUAGE_EVENT, showCursor);

    const frame = () => {
      const dx = pointer.x - ringPosition.x;
      const dy = pointer.y - ringPosition.y;
      ringPosition.x += dx * 0.18;
      ringPosition.y += dy * 0.18;
      const speed = Math.min(Math.hypot(dx, dy), 80);
      ring.style.transform = `translate3d(${ringPosition.x.toFixed(1)}px, ${ringPosition.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(1 + speed / 180).toFixed(3)}, ${(1 - speed / 500).toFixed(3)})`;

      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        window.requestAnimationFrame(frame);
      } else {
        frameRunning = false;
      }
    };

    document.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;
      dot.classList.add('is-visible');
      ring.classList.add('is-visible');
      document.documentElement.classList.add('cursor-live');
      ring.classList.toggle('is-active', Boolean(event.target instanceof Element && event.target.closest('a, button, [data-tilt]')));
      if (!frameRunning) {
        frameRunning = true;
        window.requestAnimationFrame(frame);
      }
    }, { passive: true });

    document.documentElement.addEventListener('mouseleave', () => {
      dot.classList.remove('is-visible');
      ring.classList.remove('is-visible', 'is-active');
      document.documentElement.classList.remove('cursor-live');
    });
  }

  /* ----- Glare + liquid button position (cheap, delegated) ----- */
  document.addEventListener(
    'pointermove',
    (event) => {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest(GLARE);
      if (card) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(((event.clientX - rect.left) / rect.width) * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(((event.clientY - rect.top) / rect.height) * 100).toFixed(1)}%`);
      }
      const button = event.target.closest('.btn');
      if (button) {
        const rect = button.getBoundingClientRect();
        button.style.setProperty('--bx', `${(event.clientX - rect.left).toFixed(0)}px`);
        button.style.setProperty('--by', `${(event.clientY - rect.top).toFixed(0)}px`);
      }
    },
    { passive: true },
  );

  /* ----- Click ripple ----- */
  document.addEventListener('pointerdown', (event) => {
    const button = event.target instanceof Element ? event.target.closest('.btn') : null;
    if (!button || button.disabled) return;
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    button.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  });

}
