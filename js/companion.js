/**
 * js/companion.js
 * A small 3D robot that keeps you company while you scroll.
 *
 *  - Appears once the big hero robot has scrolled out of view
 *  - Glides between the right and left side of the screen as you move from section to section
 *  - Leans, turns and flares its thruster with your scroll speed and direction
 *  - Waves and shows a short speech bubble when a new section is reached
 *  - Can be hidden with the "Hide robot guide" link in the footer (remembered in localStorage)
 *  - Never shown for visitors who prefer reduced motion; paused when the tab is hidden
 */
import { STORAGE_KEYS } from './data/site.js';
import { $, storage, prefersReducedMotion } from './utils.js';
import { t, LANGUAGE_EVENT } from './language.js';

// The sections the robot "visits", in page order (hidden sections are skipped automatically).
const SECTION_IDS = ['about', 'skills', 'experience', 'projects', 'certificates', 'contact'];
const BACK_TO_TOP_SPACE = 84; // keeps the robot away from the back-to-top button

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const smoothstep = (x) => x * x * (3 - 2 * x);

export function initCompanion() {
  const toggle = $('#toggle-companion');
  if (prefersReducedMotion()) {
    toggle?.setAttribute('hidden', '');
    return;
  }

  let enabled = storage.get(STORAGE_KEYS.companion) !== 'off';
  let heroInView = true;
  let active = false;
  let failed = false;
  let creating = false;

  let root = null;
  let bubble = null;
  let robot = null;

  // Animation state
  let x = null; // current horizontal position (px)
  let lane = 1; // 0 = left side, 1 = right side
  let velocity = 0; // smoothed vertical scroll speed (-1..1)
  let lastScrollY = window.scrollY;
  let lastTime = 0;
  let rafId = 0;
  let layoutDirty = true;
  let currentSection = '';
  let announceTimer = 0;
  let bubbleTimer = 0;
  let sectionRects = [];

  /* ----- Toggle button in the footer ----- */
  const updateToggle = () => {
    if (!toggle) return;
    toggle.textContent = enabled ? t('robot.hide') : t('robot.show');
    toggle.setAttribute('aria-pressed', String(enabled));
  };

  /* ----- Building the DOM (only once, only when first needed) ----- */
  async function ensureCompanion() {
    if (root || creating || failed) return;
    creating = true;
    root = document.createElement('div');
    root.className = 'companion';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '<div class="companion-bubble"></div><div class="robot-stage companion-stage"></div>';
    bubble = $('.companion-bubble', root);
    document.body.appendChild(root);
    try {
      const { createRobot } = await import('./robot.js');
      robot = createRobot($('.companion-stage', root), { welcome: true });
    } catch {
      robot = null;
    }
    creating = false;
    if (!robot) {
      failed = true; // no WebGL or Three.js blocked: the big hero robot is enough
      root.remove();
      root = null;
    }
  }

  /* ----- Where should the robot be right now? ----- */
  function measureSections() {
    const scrollY = window.scrollY;
    sectionRects = SECTION_IDS.map((id) => document.getElementById(id))
      .filter((element) => element && !element.hidden)
      .map((element) => {
        const rect = element.getBoundingClientRect();
        return { id: element.id, top: rect.top + scrollY, bottom: rect.bottom + scrollY };
      });
    layoutDirty = false;
  }

  /** Lane (0..1) for the current scroll position: each section boundary is a smooth side switch. */
  function computeLane() {
    if (layoutDirty) measureSections();
    const viewport = window.innerHeight;
    const anchor = window.scrollY + viewport * 0.5;
    const band = viewport * 0.45;
    let value = 1; // first section: right side
    let sectionId = sectionRects[0]?.id || '';
    sectionRects.forEach((section, index) => {
      if (anchor >= section.top) sectionId = section.id;
      const next = sectionRects[index + 1];
      if (!next) return;
      const from = index % 2 === 0 ? 1 : 0;
      const to = (index + 1) % 2 === 0 ? 1 : 0;
      const progress = clamp((anchor - (section.bottom - band)) / (2 * band), 0, 1);
      value += (to - from) * smoothstep(progress);
    });
    return { value: clamp(value, 0, 1), sectionId };
  }

  function horizontalRange() {
    const isRtl = document.documentElement.dir === 'rtl';
    const width = root.offsetWidth;
    const margin = 12;
    const min = isRtl ? BACK_TO_TOP_SPACE : margin; // the back-to-top button sits on the left in Arabic
    const max = window.innerWidth - width - (isRtl ? margin : BACK_TO_TOP_SPACE);
    return { min, max: Math.max(max, min) };
  }

  /* ----- Speech bubble ----- */
  function announce(sectionId) {
    if (!active || !bubble) return;
    const key = `robot.say.${sectionId}`;
    const text = t(key);
    if (text === key) return; // no message for this section
    bubble.textContent = text;
    bubble.classList.add('is-visible');
    robot?.welcome();
    window.clearTimeout(bubbleTimer);
    bubbleTimer = window.setTimeout(() => bubble.classList.remove('is-visible'), 3400);
  }

  /* ----- The animation loop (only runs while the robot is visible) ----- */
  function frame(now) {
    rafId = window.requestAnimationFrame(frame);
    const dt = clamp((now - lastTime) / 1000, 0.001, 0.1);
    lastTime = now;

    const scrollY = window.scrollY;
    const deltaY = scrollY - lastScrollY;
    lastScrollY = scrollY;
    velocity += (clamp(deltaY / 50, -1, 1) - velocity) * 0.14;

    const { value, sectionId } = computeLane();
    lane = value;
    const { min, max } = horizontalRange();
    const target = min + lane * (max - min);
    const previousX = x ?? target;
    x = x === null ? target : x + (target - x) * (1 - Math.pow(0.002, dt)); // glide with inertia

    const horizontalSpeed = clamp((x - previousX) / dt / 700, -1, 1);
    const facing = (0.5 - lane) * 2; // on the right side it looks left (toward the content)
    robot?.setMotion(velocity, horizontalSpeed, facing);

    root.style.transform = `translate3d(${x.toFixed(1)}px, ${(-velocity * 10).toFixed(1)}px, 0)`;
    root.classList.toggle('is-right', lane > 0.5);

    if (sectionId && sectionId !== currentSection) {
      currentSection = sectionId;
      window.clearTimeout(announceTimer);
      announceTimer = window.setTimeout(() => announce(sectionId), 650); // only if you stay a moment
    }
  }

  function startLoop() {
    if (rafId) return;
    lastTime = performance.now();
    lastScrollY = window.scrollY;
    rafId = window.requestAnimationFrame(frame);
  }

  function stopLoop() {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* ----- Show / hide ----- */
  async function refresh() {
    const introRunning = document.documentElement.classList.contains('intro-active');
    const passedHero = window.scrollY > Math.min(window.innerHeight * 0.75, 600);
    const shouldBeActive = enabled && !failed && !heroInView && passedHero && !introRunning && !document.hidden;
    if (shouldBeActive === active) return;
    active = shouldBeActive;

    if (active) {
      await ensureCompanion();
      if (!active || !root) return;
      x = null; // appear directly at the right spot
      currentSection = '';
      layoutDirty = true;
      robot.setActive(true);
      root.classList.add('is-active');
      startLoop();
    } else {
      stopLoop();
      window.clearTimeout(announceTimer);
      bubble?.classList.remove('is-visible');
      root?.classList.remove('is-active');
      robot?.setActive(false);
    }
  }

  /* ----- Events ----- */
  const heroRobot = $('#hero-robot');
  if (heroRobot && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      heroInView = entry.isIntersecting;
      refresh();
    }).observe(heroRobot);
  }
  window.addEventListener('scroll', refresh, { passive: true });
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('resize', () => (layoutDirty = true));
  window.addEventListener('load', () => (layoutDirty = true));
  window.addEventListener(LANGUAGE_EVENT, () => {
    layoutDirty = true;
    updateToggle();
    bubble?.classList.remove('is-visible');
  });

  toggle?.addEventListener('click', () => {
    enabled = !enabled;
    if (enabled) storage.remove(STORAGE_KEYS.companion);
    else storage.set(STORAGE_KEYS.companion, 'off');
    updateToggle();
    refresh();
  });

  updateToggle();
  refresh();
}
