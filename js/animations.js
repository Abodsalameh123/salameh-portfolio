/**
 * js/animations.js
 * Lightweight interactions: scroll reveal, 3D tilt, scroll progress bar,
 * back-to-top button, desktop cursor ring and page-leave transitions.
 * Everything respects the "reduce motion" setting.
 */
import { $, $$, escapeHtml, prefersReducedMotion } from './utils.js';
import { LANGUAGE_EVENT } from './language.js';
import { splitText } from './split.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/* ---------- Scroll reveal ---------- */
let revealObserver = null;

function getRevealObserver() {
  if (revealObserver || !('IntersectionObserver' in window)) return revealObserver;
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
  );
  return revealObserver;
}

/** Call this after adding new .reveal elements to the page (used by projects, skills...). */
export function observeReveals(root = document) {
  const targets = $$('.reveal:not(.is-visible)', root);
  const observer = getRevealObserver();
  if (!observer || prefersReducedMotion()) {
    targets.forEach((element) => element.classList.add('is-visible'));
    return;
  }
  targets.forEach((element) => observer.observe(element));
}

/* ---------- 3D tilt on [data-tilt] elements (mouse only) ---------- */
function initTilt() {
  if (prefersReducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const MAX_ANGLE = 6;
  let active = null;

  const reset = (element) => {
    element.style.setProperty('--tilt-x', '0deg');
    element.style.setProperty('--tilt-y', '0deg');
  };

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const card = event.target instanceof Element ? event.target.closest('[data-tilt]') : null;
    if (active && active !== card) reset(active);
    active = card;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty('--tilt-y', `${(x * MAX_ANGLE * 2).toFixed(2)}deg`);
    card.style.setProperty('--tilt-x', `${(-y * MAX_ANGLE * 2).toFixed(2)}deg`);
  });

  document.addEventListener('pointerleave', () => active && reset(active));
}

/* ---------- Scroll progress + back-to-top ---------- */
function initScrollUi() {
  const bar = $('#scroll-progress-bar');
  const backToTop = $('#back-to-top');
  let ticking = false;

  const update = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(window.scrollY / scrollable, 1) : 0;
    if (bar) bar.style.transform = `scaleX(${progress})`;
    backToTop?.classList.toggle('is-visible', window.scrollY > 700);
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  window.addEventListener('resize', update, { passive: true });
  update();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  });
}

/* ---------- Page transition when leaving to another page (e.g. the 404 page's Back button) ---------- */
function initPageTransitions() {
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[data-transition]') : null;
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || prefersReducedMotion()) return;
    event.preventDefault();
    document.body.classList.add('page-leave');
    window.setTimeout(() => {
      window.location.href = link.href;
    }, 220);
  });
}

/* ---------- Headline word-by-word reveal ----------
   Section titles (and the hero name) are split into words that rise into place.
   Whole words only, never single letters, so Arabic letters stay connected. */
const SPLIT_SELECTOR = '.section-title, [data-split]';

const splitElement = (element) => splitText(element);

function initTextSplit() {
  if (prefersReducedMotion()) return;
  const targets = $$(SPLIT_SELECTOR);
  const observer =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.classList.add('split-in');
              observer.unobserve(entry.target);
            });
          },
          { threshold: 0.4 },
        )
      : null;

  targets.forEach((element) => {
    splitElement(element);
    if (element.dataset.split === 'hero') return; // the hero name starts with the hero (CSS: html.hero-ready)
    if (observer) observer.observe(element);
    else element.classList.add('split-in');
  });
  // After a language change the text is replaced, so split it again.
  window.addEventListener(LANGUAGE_EVENT, () => targets.forEach(splitElement));
}

/* ---------- Parallax + experience timeline line (scroll-linked) ---------- */
function initScrollEffects() {
  if (prefersReducedMotion()) return;
  const parallax = $$('[data-parallax]').map((element) => ({ element, speed: parseFloat(element.dataset.parallax) || 0 }));
  let ticking = false;

  const update = () => {
    ticking = false;
    const scrollY = window.scrollY;
    const viewport = window.innerHeight;
    // Hero layers move at different speeds, giving depth. Only while the hero is on screen.
    if (scrollY < viewport * 1.3) {
      parallax.forEach(({ element, speed }) => element.style.setProperty('--py', `${(scrollY * speed).toFixed(1)}px`));
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();
}

/* ---------- Technology marquee: speeds up and reverses with your scrolling ---------- */
function initMarquee() {
  const marquee = $('.marquee');
  const track = $('#marquee-track');
  if (!marquee || !track || prefersReducedMotion()) return;

  let x = 0;
  let width = 0;
  let boost = 0;
  let direction = 1;
  let directionTarget = 1;
  let lastTime = 0;
  let lastScrollY = window.scrollY;
  let rafId = 0;
  let visible = false;

  const measure = () => {
    width = track.scrollWidth / 2; // the track holds two identical halves
  };

  const frame = (now) => {
    rafId = window.requestAnimationFrame(frame);
    const dt = clamp((now - lastTime) / 1000, 0.001, 0.05);
    lastTime = now;
    const deltaY = window.scrollY - lastScrollY;
    lastScrollY = window.scrollY;
    if (Math.abs(deltaY) > 1) directionTarget = deltaY > 0 ? 1 : -1;
    direction += (directionTarget - direction) * 0.08;
    boost += (Math.min(Math.abs(deltaY), 60) - boost) * 0.1;
    x -= (45 + boost * 14) * direction * dt; // 45px/s when idle, faster while scrolling
    if (width) {
      x %= width;
      if (x > 0) x -= width;
    }
    track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
  };

  const sync = () => {
    if (visible && !document.hidden) {
      if (rafId) return;
      lastTime = performance.now();
      lastScrollY = window.scrollY;
      rafId = window.requestAnimationFrame(frame);
    } else {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(marquee);
  }
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('resize', measure);
  window.addEventListener(LANGUAGE_EVENT, measure);
  document.fonts?.ready.then(measure);
  measure();
}

/* ---------- Counters (the numbers in the About section count up when seen) ---------- */
let countersDone = false;

export function observeCounters(root = document) {
  const counters = $$('[data-count]', root);
  const finish = () => counters.forEach((element) => (element.textContent = element.dataset.count));
  if (prefersReducedMotion() || !('IntersectionObserver' in window) || countersDone) {
    finish();
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      const entering = entries.filter((entry) => entry.isIntersecting);
      entering.forEach((entry) => {
        observer.unobserve(entry.target);
        const target = Number(entry.target.dataset.count) || 0;
        const started = performance.now();
        const step = (now) => {
          const progress = clamp((now - started) / 1600, 0, 1);
          entry.target.textContent = String(Math.round(target * (1 - Math.pow(1 - progress, 4))));
          if (progress < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
      });
      if (entering.length) countersDone = true;
    },
    { threshold: 0.6 },
  );
  counters.forEach((element) => observer.observe(element));
}

export function initAnimations() {
  initTextSplit();
  initScrollEffects();
  initMarquee();
  observeReveals();
  initTilt();
  initScrollUi();
  initPageTransitions();
}
