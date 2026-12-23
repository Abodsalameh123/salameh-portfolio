/**
 * js/navigation.js
 * Sticky header state, mobile menu, active-section highlighting and the
 * sliding indicator under the active link (desktop).
 */
import { $, $$ } from './utils.js';
import { t, LANGUAGE_EVENT } from './language.js';

const DESKTOP_QUERY = '(min-width: 1100px)';

export function initNavigation() {
  const header = $('#site-header');
  const panel = $('#nav-panel');
  const toggle = $('#nav-toggle');
  const indicator = $('.nav-indicator');
  const desktop = window.matchMedia(DESKTOP_QUERY);

  /* ----- Header shadow once the page is scrolled ----- */
  const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  /* ----- Mobile menu ----- */
  const setMenu = (open) => {
    panel.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? t('nav.closeMenu') : t('nav.openMenu'));
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (toggle.getAttribute('aria-expanded') === 'true' && event.target instanceof Element && !event.target.closest('#site-header')) {
      setMenu(false);
    }
  });
  desktop.addEventListener('change', () => setMenu(false));
  window.addEventListener(LANGUAGE_EVENT, () => setMenu(toggle.getAttribute('aria-expanded') === 'true'));

  /* ----- Active link + sliding indicator ----- */
  const links = () => $$('[data-nav-link]').filter((link) => !link.closest('[hidden]'));

  const moveIndicator = (activeLink) => {
    if (!indicator || !desktop.matches || !activeLink) {
      if (indicator) indicator.style.opacity = '0';
      return;
    }
    indicator.style.opacity = '1';
    indicator.style.width = `${activeLink.offsetWidth - 24}px`;
    indicator.style.transform = `translateX(${activeLink.offsetLeft + 12}px)`;
  };

  let activeId = 'home';
  const setActive = (id) => {
    activeId = id;
    let activeLink = null;
    links().forEach((link) => {
      const isActive = link.dataset.navLink === id;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
        activeLink = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });
    moveIndicator(activeLink);
  };

  const refreshIndicator = () => setActive(activeId);
  window.addEventListener('resize', refreshIndicator);
  window.addEventListener(LANGUAGE_EVENT, () => window.requestAnimationFrame(refreshIndicator));
  document.fonts?.ready.then(refreshIndicator);

  /* ----- Scroll spy ----- */
  const sections = () => $$('main > section[id]').filter((section) => !section.hidden);
  const groupOf = (section) => section.dataset.navGroup || section.id;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(groupOf(entry.target));
        });
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    sections().forEach((section) => observer.observe(section));
  }

  // Short last sections (like Contact) may never reach the middle of the screen.
  window.addEventListener(
    'scroll',
    () => {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6;
      if (atBottom) {
        const last = sections().at(-1);
        if (last) setActive(groupOf(last));
      }
    },
    { passive: true },
  );

  setActive('home');
}
