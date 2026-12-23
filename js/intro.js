/**
 * js/intro.js
 * The cinematic welcome screen: logo reveal, robot, letter-by-letter greeting and a
 * 0 to 100% counter, followed by a curtain that opens onto the page.
 *  - Shown once per browser session (every new visit / new tab), remembered in sessionStorage
 *  - Never shown with "reduce motion"
 *  - Skippable with the button or the Esc key
 *  - Never blocks the page: if the robot fails to load, the intro still finishes
 */
import { STORAGE_KEYS } from './data/site.js';
import { $, showRobotFallback } from './utils.js';

// sessionStorage can throw (private mode), so every access is wrapped
const sessionFlag = {
  set: () => { try { window.sessionStorage.setItem(STORAGE_KEYS.introSeen, '1'); } catch { /* ignore */ } },
  remove: () => { try { window.sessionStorage.removeItem(STORAGE_KEYS.introSeen); } catch { /* ignore */ } },
};
import { splitText } from './split.js';

const DURATION_MS = 3800; // time the counter takes to reach 100%
const OPEN_CURTAIN_AT_MS = 480; // after the content has started to blur away
const CLEAN_UP_AT_MS = 1600;

export const isIntroActive = () => document.documentElement.classList.contains('intro-active');

/** Resolves when the curtain starts opening (the page can begin animating), or immediately if there is no intro. */
export function runIntro() {
  return new Promise((resolve) => {
    if (!isIntroActive()) {
      resolve();
      return;
    }

    const overlay = $('#intro');
    const stage = $('#intro-robot');
    const bar = $('#intro-progress-bar');
    const progress = $('#intro-progress');
    const percentText = $('#intro-percent');
    const skipButton = $('#intro-skip');
    const title = $('.intro-title');
    let robot = null;
    let finished = false;
    let rafId = 0;
    let doneTimer = 0;

    // The counter waits at 92% until the page and fonts have really loaded
    let pageLoaded = document.readyState === 'complete';
    let fontsLoaded = !document.fonts;
    if (!pageLoaded) window.addEventListener('load', () => (pageLoaded = true), { once: true });
    document.fonts?.ready.then(() => (fontsLoaded = true));

    splitText(title);
    window.setTimeout(() => title.classList.add('split-in'), 650);

    const finish = () => {
      if (finished) return;
      finished = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(doneTimer);
      document.removeEventListener('keydown', onKeyDown);
      sessionFlag.set();
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.get('intro') === '1') {
          url.searchParams.delete('intro');
          window.history.replaceState(null, '', url);
        }
      } catch {
        /* ignore URL/history restrictions */
      }

      overlay.classList.add('is-leaving'); // content blurs and scales away
      window.setTimeout(() => {
        overlay.classList.add('is-opening'); // curtain halves slide apart
        resolve(); // the hero starts animating behind the curtain
      }, OPEN_CURTAIN_AT_MS);
      window.setTimeout(() => {
        robot?.destroy();
        document.documentElement.classList.remove('intro-active');
        overlay.classList.remove('is-leaving', 'is-opening');
        $('#main')?.focus({ preventScroll: true });
      }, CLEAN_UP_AT_MS);
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape') finish();
    };
    document.addEventListener('keydown', onKeyDown);
    skipButton.addEventListener('click', finish, { once: true });
    skipButton.focus({ preventScroll: true });

    // Counter driven by time, so it always completes even on a slow connection
    const startedAt = performance.now();
    const tick = (now) => {
      const ready = pageLoaded && fontsLoaded;
      const raw = Math.min(((now - startedAt) / DURATION_MS) * 100, ready ? 100 : 92);
      const percent = Math.round(raw);
      percentText.textContent = String(percent);
      bar.style.transform = `scaleX(${(raw / 100).toFixed(3)})`;
      progress.setAttribute('aria-valuenow', String(percent));
      if (percent >= 100) {
        if (!doneTimer) doneTimer = window.setTimeout(finish, 350);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    // Load the 3D robot without blocking anything.
    import('./robot.js')
      .then(({ createRobot }) => {
        if (!finished) robot = createRobot(stage, { welcome: true });
      })
      .catch(() => showRobotFallback(stage));
  });
}

/** Lets the visitor watch the intro again (footer link). */
export function replayIntro() {
  sessionFlag.remove();
  const html = document.documentElement;
  const overlay = $('#intro');
  const bar = $('#intro-progress-bar');
  const progress = $('#intro-progress');
  const percentText = $('#intro-percent');

  window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  overlay?.classList.remove('is-leaving', 'is-opening');
  if (bar) bar.style.transform = 'scaleX(0)';
  if (progress) progress.setAttribute('aria-valuenow', '0');
  if (percentText) percentText.textContent = '0';

  html.classList.add('intro-active');
  runIntro().then(() => {
    window.ScrollTrigger?.refresh();
  });
}
