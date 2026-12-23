/**
 * js/notfound.js
 * Script for 404.html: theme + language + the robot. Reuses the same modules as the main page.
 */
import { initLanguage } from './language.js';
import { initTheme } from './theme.js';
import { hydrateIcons } from './icons.js';
import { createRobot } from './robot.js';
import { showRobotFallback, $ } from './utils.js';
import { t, LANGUAGE_EVENT } from './language.js';

initLanguage();
initTheme();
hydrateIcons();

const setTitle = () => {
  document.title = t('notFound.meta');
};
setTitle();
window.addEventListener(LANGUAGE_EVENT, setTitle);

// Page-leave transition for the "Back to Home" link
document.addEventListener('click', (event) => {
  const link = event.target instanceof Element ? event.target.closest('a[data-transition]') : null;
  if (!link || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  event.preventDefault();
  document.body.classList.add('page-leave');
  window.setTimeout(() => (window.location.href = link.href), 220);
});

const stage = $('#notfound-robot');
try {
  createRobot(stage, { welcome: true });
} catch {
  showRobotFallback(stage);
}
