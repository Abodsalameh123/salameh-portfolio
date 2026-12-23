/**
 * js/scroll.js
 * Smooth (inertia) scrolling with Lenis, wired to GSAP ScrollTrigger.
 * Touch devices keep their native scrolling. Disabled for "reduce motion".
 * Other files call scrollToY() so smooth scrolling always goes through one place.
 */
import { $, prefersReducedMotion } from './utils.js';

let lenis = null;

export const getLenis = () => lenis;

export function scrollToY(y) {
  if (lenis) lenis.scrollTo(y, { duration: 1.4 });
  else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export function initSmoothScroll() {
  const { Lenis, gsap, ScrollTrigger } = window;
  if (prefersReducedMotion() || typeof Lenis !== 'function') return null;

  const html = document.documentElement;
  lenis = new Lenis({
    duration: 1.15,
    easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
    smoothWheel: true,
  });

  if (gsap && ScrollTrigger) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const loop = (time) => {
      lenis.raf(time);
      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);
  }

  // Do not scroll the page behind the intro or an open project window
  const syncLock = () => {
    const locked = html.classList.contains('no-scroll') || html.classList.contains('intro-active');
    if (locked) lenis.stop();
    else lenis.start();
  };
  new MutationObserver(syncLock).observe(html, { attributes: true, attributeFilter: ['class'] });
  syncLock();

  // In-page links (#about, #contact...) glide instead of jumping
  document.addEventListener('click', (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash.length < 2) return;
    const target = $(hash);
    if (!target || target.hidden) return;
    event.preventDefault();
    lenis.scrollTo(target, { offset: -(parseFloat(getComputedStyle(html).getPropertyValue('--nav-h')) || 68), duration: 1.5 });
    window.history.replaceState(null, '', hash);
  });

  return lenis;
}
