/**
 * js/cinema.js
 * The "cinematic" layer. Everything here is decoration on top of a fully working page:
 * if GSAP failed to load, or the visitor prefers reduced motion, the site still works.
 *
 *  - Typed role + glitch on the hero name
 *  - Scroll-scrubbed paragraph, outlined section words, kinetic text bands
 *  - A different transition for each section (circle wipe, 3D page tilt, curtain, blur, colour wipe)
 *  - Horizontal scrolling skills (pinned with native CSS sticky, no scroll hijacking)
 *  - Footer reveal
 */
import { $, $$, prefersReducedMotion } from './utils.js';
import { t, LANGUAGE_EVENT } from './language.js';
import { splitWords } from './split.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const sleep = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
const isRtl = () => document.documentElement.dir === 'rtl';
const navHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 68;

/* ====================================================================== */
/* Hero: typed role                                                        */
/* ====================================================================== */
let typingToken = 0;

function startTypedRole() {
  const host = $('#hero-role');
  const typed = host && $('.typed', host);
  if (!typed) return;
  const token = ++typingToken;
  const rtl = isRtl();
  host.setAttribute('dir', rtl ? 'rtl' : 'ltr');
  typed.setAttribute('dir', rtl ? 'rtl' : 'ltr');
  const caret = $('.caret', host);
  caret?.removeAttribute('hidden');

  const phrases = t('hero.roles');
  if (!Array.isArray(phrases) || !phrases.length) return;

  (async () => {
    let index = 0;
    while (token === typingToken) {
      const phrase = phrases[index % phrases.length];
      if (isRtl()) {
        const segments = typeof Intl.Segmenter === 'function'
          ? Array.from(new Intl.Segmenter('ar', { granularity: 'grapheme' }).segment(phrase), (part) => part.segment)
          : Array.from(phrase);
        for (let i = 1; i <= segments.length && token === typingToken; i += 1) {
          typed.textContent = segments.slice(0, i).join('');
          await sleep(75);
        }
        await sleep(1800);
        for (let i = segments.length - 1; i >= 0 && token === typingToken; i -= 1) {
          typed.textContent = segments.slice(0, i).join('');
          await sleep(38);
        }
        await sleep(260);
      } else {
        for (let i = 1; i <= phrase.length && token === typingToken; i += 1) {
          typed.textContent = phrase.slice(0, i);
          await sleep(70);
        }
        await sleep(1800);
        for (let i = phrase.length - 1; i >= 0 && token === typingToken; i -= 1) {
          typed.textContent = phrase.slice(0, i);
          await sleep(32);
        }
        await sleep(260);
      }
      index += 1;
    }
  })();
}

/* ====================================================================== */
/* Hero: occasional glitch on the name                                     */
/* ====================================================================== */
function initGlitch() {
  const name = $('.hero-name');
  if (!name || prefersReducedMotion()) return;
  const glitch = () => {
    if (window.scrollY > window.innerHeight * 0.8) return; // only while the hero is visible
    name.classList.remove('is-glitching');
    void name.offsetWidth;
    name.classList.add('is-glitching');
  };
  name.addEventListener('animationend', (event) => {
    if (event.animationName === 'glitch') name.classList.remove('is-glitching');
  });
  name.addEventListener('pointerenter', glitch);
  const loop = () => {
    window.setTimeout(() => {
      glitch();
      loop();
    }, 6000 + Math.random() * 4500);
  };
  window.setTimeout(loop, 4500);
}

/* ====================================================================== */
/* Big outlined words behind sections (created here, scrubbed by GSAP)     */
/* ====================================================================== */
const BG_WORDS = [
  ['about', 'nav.about'],
  ['skills', 'nav.skills'],
  ['projects', 'nav.projects'],
  ['contact', 'nav.contact'],
];

function initBackgroundWords(gsap) {
  const words = [];
  BG_WORDS.forEach(([id, key]) => {
    const section = document.getElementById(id);
    if (!section || section.hidden) return;
    const word = document.createElement('span');
    word.className = 'bg-word';
    word.setAttribute('aria-hidden', 'true');
    word.dataset.key = key;
    word.textContent = t(key);
    section.prepend(word);
    words.push(word);
    if (gsap) {
      const direction = isRtl() ? -1 : 1;
      gsap.fromTo(
        word,
        { yPercent: -15, xPercent: -8 * direction },
        { yPercent: 35, xPercent: 8 * direction, ease: 'none', scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
      );
    }
  });
  window.addEventListener(LANGUAGE_EVENT, () => words.forEach((word) => (word.textContent = t(word.dataset.key))));
}

/* ====================================================================== */
/* About paragraph: words light up as you scroll                           */
/* ====================================================================== */
function initScrubParagraph(gsap) {
  const paragraph = $('[data-scrub-words]');
  if (!paragraph) return;
  let tween = null;
  const build = () => {
    tween?.scrollTrigger?.kill();
    tween?.kill();
    const words = splitWords(paragraph);
    if (!words.length) return;
    tween = gsap.fromTo(
      words,
      { opacity: 0.14 },
      { opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: paragraph, start: 'top 85%', end: 'bottom 50%', scrub: true } },
    );
  };
  build();
  window.addEventListener(LANGUAGE_EVENT, () => window.requestAnimationFrame(build));
}

/* ====================================================================== */
/* One distinct transition per section                                     */
/* ====================================================================== */
function initSectionTransitions(gsap) {
  const direction = () => (isRtl() ? -1 : 1);
  const visible = (selector) => {
    const element = $(selector);
    return element && !element.closest('[hidden]') ? element : null;
  };

  // HERO: zoom out and blur as you leave
  const heroInner = $('.hero-inner');
  if (heroInner) {
    gsap.to(heroInner, {
      scale: 0.9,
      opacity: 0.2,
      filter: 'blur(8px)',
      transformOrigin: '50% 100%',
      ease: 'none',
      scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true },
    });
  }
  // HERO NAME: letters spread apart
  const heroName = $('.hero-name');
  if (heroName) {
    gsap.to(heroName, { letterSpacing: '0.05em', ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } });
  }

  // ABOUT: circular wipe
  const aboutGrid = visible('#about .about-grid');
  if (aboutGrid) {
    gsap.fromTo(
      aboutGrid,
      { clipPath: 'circle(5% at 50% 25%)' },
      { clipPath: 'circle(110% at 50% 50%)', ease: 'none', scrollTrigger: { trigger: '#about', start: 'top 92%', end: 'top 30%', scrub: true } },
    );
  }

  // PROJECTS: heading scales in out of a blur
  const projectsHeader = visible('#projects .section-header');
  if (projectsHeader) {
    gsap.fromTo(
      projectsHeader,
      { scale: 0.82, filter: 'blur(10px)', transformOrigin: isRtl() ? '100% 50%' : '0% 50%' },
      { scale: 1, filter: 'blur(0px)', ease: 'none', scrollTrigger: { trigger: projectsHeader, start: 'top 95%', end: 'top 60%', scrub: true } },
    );
  }

  // CONTACT: a dark circle floods the section, the title stretches into place
  const wipe = $('.contact-wipe');
  if (wipe) {
    gsap.fromTo(
      wipe,
      { clipPath: 'circle(0% at 50% 20%)' },
      { clipPath: 'circle(150% at 50% 20%)', ease: 'none', scrollTrigger: { trigger: '#contact', start: 'top 90%', end: 'top 20%', scrub: true } },
    );
  }
  const contactTitle = $('#contact-title');
  if (contactTitle) {
    gsap.fromTo(
      contactTitle,
      { letterSpacing: '0.3em', opacity: 0.2, filter: 'blur(10px)' },
      { letterSpacing: '-0.01em', opacity: 1, filter: 'blur(0px)', ease: 'none', scrollTrigger: { trigger: contactTitle, start: 'top 95%', end: 'top 50%', scrub: true } },
    );
  }

  // KINETIC TEXT BANDS: slide sideways while you scroll
  $$('[data-band]').forEach((band) => {
    const sign = band.dataset.band === 'reverse' ? -1 : 1;
    const track = $('.band-track', band);
    if (!track) return;
    gsap.fromTo(
      track,
      { xPercent: sign > 0 ? 0 : -33 },
      { xPercent: sign > 0 ? -33 : 0, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: 0.5 } },
    );
  });

  // FOOTER: the giant name rises into place
  const giant = $('.footer-giant');
  if (giant) {
    gsap.fromTo(
      giant,
      { yPercent: 70, opacity: 0.1 },
      { yPercent: 0, opacity: 1, ease: 'none', scrollTrigger: { trigger: '.site-footer', start: 'top 100%', end: 'bottom bottom', scrub: true } },
    );
  }
  void direction;
}

/* ====================================================================== */
/* Horizontal skills (native sticky, desktop only)                         */
/* ====================================================================== */
function initHorizontalSkills() {
  const section = $('#skills');
  const sticky = section && $(':scope > .container', section);
  const track = $('#skills-grid');
  if (!section || !sticky || !track) return;

  const query = window.matchMedia('(min-width: 1024px)');
  let enabled = false;
  let delta = 0;
  let stickyHeight = 0;
  let bar = null;
  let ticking = false;

  const measure = () => {
    if (!enabled) return;
    section.style.height = '';
    stickyHeight = window.innerHeight - navHeight();
    const padding = parseFloat(getComputedStyle(sticky).paddingLeft) || 0;
    delta = Math.max(0, track.offsetWidth - (window.innerWidth - padding * 2));
    section.style.height = `${stickyHeight + delta}px`;
    update();
  };

  const update = () => {
    ticking = false;
    if (!enabled) return;
    const rect = section.getBoundingClientRect();
    const progress = delta > 0 ? clamp((navHeight() - rect.top) / delta, 0, 1) : 0;
    const sign = isRtl() ? 1 : -1;
    track.style.transform = `translate3d(${(sign * progress * delta).toFixed(1)}px, 0, 0)`;
    if (bar) bar.style.transform = `scaleX(${progress.toFixed(3)})`;

    // Cards swing in 3D as they pass through the middle of the screen
    Array.from(track.children).forEach((card) => {
      const box = card.getBoundingClientRect();
      const offset = clamp((box.left + box.width / 2 - window.innerWidth / 2) / window.innerWidth, -1, 1);
      card.style.transform = `perspective(1200px) rotateY(${(-offset * 20).toFixed(2)}deg) scale(${(1 - Math.abs(offset) * 0.08).toFixed(3)})`;
    });
  };

  const onScroll = () => {
    if (ticking || !enabled) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };

  const enable = () => {
    if (enabled) return;
    enabled = true;
    section.classList.add('is-hscroll');
    bar = document.createElement('div');
    bar.className = 'hscroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<i></i>';
    sticky.appendChild(bar);
    bar = $('i', bar);
    measure();
  };

  const disable = () => {
    if (!enabled) return;
    enabled = false;
    section.classList.remove('is-hscroll');
    section.style.height = '';
    track.style.transform = '';
    Array.from(track.children).forEach((card) => (card.style.transform = ''));
    $('.hscroll-progress', sticky)?.remove();
    bar = null;
  };

  const sync = () => {
    if (query.matches) enable();
    else disable();
    measure();
    window.ScrollTrigger?.refresh();
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  window.addEventListener(LANGUAGE_EVENT, () => window.requestAnimationFrame(measure));
  document.fonts?.ready.then(measure);
  query.addEventListener('change', sync);
  sync();
}

/* ====================================================================== */
/* Public                                                                  */
/* ====================================================================== */
/** Called once the intro has finished. */
export function startHeroText() {
  startTypedRole();
}

export function initCinema() {
  // The typed role also translates its text for visitors who prefer reduced motion
  window.addEventListener(LANGUAGE_EVENT, startTypedRole);
  if (prefersReducedMotion()) return;

  initGlitch();

  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  initBackgroundWords(gsap);
  initScrubParagraph(gsap);
  initSectionTransitions(gsap);

  // Layout moves when fonts/images load or the language changes: re-measure all triggers
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener('load', refresh);
  document.fonts?.ready.then(refresh);
  window.addEventListener(LANGUAGE_EVENT, () => window.setTimeout(refresh, 120));
}
