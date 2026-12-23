/**
 * js/experience.js
 * ---------------------------------------------------------------
 * The scroll-driven Experience timeline (GSAP + ScrollTrigger).
 *
 *  - The spine draws itself while you scroll (scrubbed).
 *  - Cards slide in alternately from both sides with 3D depth; their parts
 *    (step, date, title, company, text, badges) appear one after another.
 *  - The card nearest the middle of the screen becomes "active": it glows,
 *    the others dim, the counter (01 / 02) updates.
 *  - Big outlined numbers and the glowing orbs move at their own speed (parallax).
 *  - On desktop the cards tilt in 3D towards the mouse and a light follows it.
 *  - Direction (left/right) is mirrored automatically for Arabic (RTL).
 *  - Reduced motion: no movement, everything is simply visible.
 *
 * The markup is created in js/sections.js (renderExperience). Whenever it is
 * re-rendered (language change) this file rebuilds its animations.
 */
import { $, $$, prefersReducedMotion } from './utils.js';

let context = null; // gsap.context: lets us undo every animation before rebuilding
let cleanup = [];

const isRtl = () => document.documentElement.dir === 'rtl';

function teardown() {
  cleanup.forEach((fn) => fn());
  cleanup = [];
  context?.revert();
  context = null;
}

/** Shows everything immediately (reduced motion, or GSAP missing). */
function showStatic(root, items) {
  root.classList.add('xp-static');
  items.forEach((item) => item.classList.add('is-active'));
}

function setupTilt(items) {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  items.forEach((item) => {
    const card = $('[data-xp-card]', item);
    const tilt = $('[data-xp-tilt]', item);
    if (!card || !tilt) return;
    const rotX = window.gsap.quickTo(tilt, 'rotationX', { duration: 0.5, ease: 'power3.out' });
    const rotY = window.gsap.quickTo(tilt, 'rotationY', { duration: 0.5, ease: 'power3.out' });

    const onMove = (event) => {
      const box = card.getBoundingClientRect();
      const px = (event.clientX - box.left) / box.width;
      const py = (event.clientY - box.top) / box.height;
      rotY((px - 0.5) * 12);
      rotX((0.5 - py) * 10);
      tilt.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      tilt.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    };
    const onLeave = () => {
      rotX(0);
      rotY(0);
    };
    card.addEventListener('pointermove', onMove);
    card.addEventListener('pointerleave', onLeave);
    cleanup.push(() => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
    });
  });
}

function build() {
  teardown();
  const section = $('#experience');
  const list = $('#experience-list');
  if (!section || !list || section.hidden) return;
  const items = $$('[data-xp-item]', list);
  if (!items.length) return;

  list.classList.remove('xp-static');
  const { gsap, ScrollTrigger } = window;
  if (prefersReducedMotion() || !gsap || !ScrollTrigger) {
    showStatic(list, items);
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  const rtl = isRtl();
  const narrow = window.matchMedia('(max-width: 819px)').matches;
  const hud = $('#xp-hud');
  const hudNumber = hud && $('.xp-hud-number', hud);
  const hudTitle = hud && $('.xp-hud-title', hud);
  let activeIndex = -1;

  const setActive = (index) => {
    if (index === activeIndex) return;
    activeIndex = index;
    items.forEach((item, i) => item.classList.toggle('is-active', i === index));
    if (hudNumber) {
      hudNumber.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
      hudTitle.textContent = $('.xp-title', items[index])?.textContent ?? '';
      gsap.fromTo([hudNumber, hudTitle], { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.06, overwrite: true });
    }
  };

  context = gsap.context(() => {
    /* ----- The spine draws itself with the scroll ----- */
    list.style.setProperty('--xp-progress', '0');
    gsap.to(list, {
      '--xp-progress': 1,
      ease: 'none',
      scrollTrigger: { trigger: list, start: 'top 60%', end: 'bottom 60%', scrub: 0.4 },
    });

    items.forEach((item, index) => {
      // Where does this card come from? Alternates; mirrored in Arabic.
      const side = (index % 2 === 0 ? -1 : 1) * (rtl ? -1 : 1);
      const distance = narrow ? 36 : 110;
      const card = $('[data-xp-card]', item);
      const parts = $$('.xp-part', item);
      const node = $('.xp-node', item);
      const number = $('[data-xp-bignum]', item);
      const orb = $('.xp-orb', item);

      /* ----- Entrance: card flies in from its side with depth, then each part follows ----- */
      const enter = gsap.timeline({
        defaults: { ease: 'power3.out' },
        scrollTrigger: { trigger: item, start: 'top 82%', toggleActions: 'play none none reverse' },
      });
      enter
        .from(node, { scale: 0, duration: 0.6, ease: 'back.out(2.2)' }, 0)
        .from(card, { x: side * distance, z: -160, rotationY: narrow ? 0 : side * -16, transformPerspective: 1200, opacity: 0, duration: 1.05 }, 0.05)
        .from(number, { x: side * -60, opacity: 0, duration: 1.1 }, 0.1)
        .from(parts, { y: 26, opacity: 0, filter: 'blur(6px)', duration: 0.75, stagger: 0.09 }, 0.35);

      /* ----- Parallax: depth elements drift at different speeds while scrolling ----- */
      if (number) gsap.fromTo(number, { yPercent: 26 }, { yPercent: -26, ease: 'none', scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: true } });
      if (orb) gsap.fromTo(orb, { yPercent: 40, xPercent: side * 12 }, { yPercent: -40, xPercent: side * -12, ease: 'none', scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });

      /* ----- Active highlight: the card in the middle of the screen ----- */
      ScrollTrigger.create({
        trigger: item,
        start: index === 0 ? 'top bottom' : 'top 62%',
        end: index === items.length - 1 ? 'max' : 'bottom 62%', // first/last stay active at the ends
        onToggle: (self) => {
          if (self.isActive) setActive(index);
        },
      });
    });

    /* ----- The counter pill is only shown while the timeline is on screen ----- */
    if (hud) {
      ScrollTrigger.create({
        trigger: list,
        start: 'top 70%',
        end: 'bottom 40%',
        onToggle: (self) => hud.classList.toggle('is-visible', self.isActive),
      });
    }
  }, list);

  setActive(0);
  setupTilt(items);
  ScrollTrigger.refresh();
}

export function initExperience() {
  build();
  // Re-render (language change) replaces the markup, so the animations are rebuilt
  window.addEventListener('portfolio:experience-rendered', build);
  window.matchMedia('(max-width: 819px)').addEventListener?.('change', build);
}
