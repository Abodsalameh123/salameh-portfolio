/**
 * js/main.js
 * Entry point: starts every part of the website in the right order.
 * (Loaded with <script type="module"> from index.html.)
 */
import { initLanguage } from './language.js';
import { initTheme } from './theme.js';
import { hydrateIcons } from './icons.js';
import { initSections } from './sections.js';
import { initProjects } from './projects.js';
import { initContact } from './contact.js';
import { initCv } from './cv.js';
import { initNavigation } from './navigation.js';
import { initAnimations } from './animations.js';
import { initCompanion } from './companion.js';
import { initSmoothScroll } from './scroll.js';
import { initCursorFx } from './cursor.js';
import { initCinema, startHeroText } from './cinema.js';
import { initExperience } from './experience.js';
import { runIntro, replayIntro } from './intro.js';
import { loadRemoteContent } from './remote.js';
import { $, showRobotFallback } from './utils.js';

/** Creates the hero robot only once the intro is over (so only one WebGL scene runs at a time). */
async function startHeroRobot() {
  const container = $('#hero-robot');
  if (!container) return;
  try {
    const { createRobot } = await import('./robot.js');
    createRobot(container, { welcome: true });
  } catch (error) {
    // Three.js could not load (offline / blocked CDN): show the illustration instead.
    console.warn('[Portfolio] 3D robot unavailable, showing the illustration instead.', error);
    showRobotFallback(container);
  }
}

/** The 3D background scene is created after the intro so only one heavy scene runs at a time. */
async function startBackground() {
  try {
    const { initBackground } = await import('./background.js');
    initBackground();
  } catch (error) {
    console.warn('[Portfolio] 3D background unavailable.', error);
  }
}

function boot() {
  initSmoothScroll(); // 0. smooth scrolling (Lenis) first, so every later scroll goes through it
  initLanguage(); // 1. language first: it fills in all the text
  initTheme();
  hydrateIcons();
  initSections(); // 2. data-driven sections (also hides empty ones)
  hydrateIcons();
  initProjects();
  hydrateIcons();
  initContact();
  initCv();
  initNavigation(); // 3. after sections, so hidden ones are skipped
  initAnimations();
  initCursorFx();
  initCinema();
  initExperience();
  initCompanion();

  $('#footer-year').textContent = String(new Date().getFullYear());
  $('#replay-intro')?.addEventListener('click', replayIntro);

  runIntro().then(() => {
    // Hero text animates in once the intro is gone (or immediately for returning visitors)
    document.documentElement.classList.add('hero-ready');
    startHeroText();
    startBackground();
    window.ScrollTrigger?.refresh();
    return startHeroRobot();
  });
}

// Content from the admin panel database (if available) is loaded first; otherwise js/data/*.js is used
loadRemoteContent().finally(boot);
