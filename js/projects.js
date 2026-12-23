/**
 * js/projects.js
 * Renders the project gallery, the category filter and the details window
 * from js/data/projects.js. Adding a project there is all you need to do.
 */
import { projects } from './data/projects.js';
import { $, $$, escapeHtml, safeUrl, showToast, prefersReducedMotion } from './utils.js';
import { icon } from './icons.js';
import { t, pick, getLanguage, LANGUAGE_EVENT } from './language.js';
import { observeReveals } from './animations.js';
import { scrollToY } from './scroll.js';
import { buildSlides, galleryMarkup, initGallery } from './gallery.js';

const FILTERS = ['all', 'frontend', 'backend', 'fullstack'];

let activeFilter = 'all';
let openProjectId = null;

const visibleProjects = () => projects.filter((project) => project && project.visible !== false);
const findProject = (id) => visibleProjects().find((project) => project.id === id);

/* ------------------------------------------------------------------ */
/* Small HTML builders                                                 */
/* ------------------------------------------------------------------ */

function statusBadge(project) {
  const status = project.status || 'completed';
  return `<span class="status-badge status-${escapeHtml(status)}">${escapeHtml(t(`projects.status.${status}`))}</span>`;
}

function techBadges(project) {
  return `<ul class="badge-list">${(project.technologies || []).map((tech) => `<li class="badge">${escapeHtml(tech)}</li>`).join('')}</ul>`;
}

/** A real link when a URL exists; otherwise a button that explains the link isn't added yet. */
function linkButton(kind, url, className = 'btn btn-outline btn-sm') {
  const label = t(`projects.${kind}`);
  const safe = safeUrl(url);
  if (safe) {
    return `<a class="${className}" href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${icon(
      kind === 'github' ? 'github' : 'external-link',
    )}<span>${escapeHtml(label)}</span></a>`;
  }
  // The live demo button is only shown "when available"; the GitHub one explains itself.
  if (kind === 'demo') return '';
  return `<button type="button" class="${className} is-unavailable" data-unavailable="${kind}">${icon('github')}<span>${escapeHtml(label)}</span></button>`;
}

function projectImage(project, title, className = '') {
  const src = safeUrl(project.image);
  if (!src) return '';
  return `<img ${className ? `class="${className}"` : ''} src="${escapeHtml(src)}" alt="${escapeHtml(
    t('projects.previewAlt', { title }),
  )}" loading="lazy" decoding="async" width="800" height="500" />`;
}

function projectCard(project, index, inShowcase = false) {
  const title = pick(project.title);
  const id = escapeHtml(project.id);
  // In the 3D scroll showcase, js moves the cards, so they don't use reveal/tilt.
  const articleAttributes = inShowcase
    ? `class="project-card is-showcase" data-index="${index}"`
    : `class="project-card reveal" data-tilt style="--reveal-delay: ${index * 90}ms"`;
  const number = inShowcase ? `<span class="project-number">${String(index + 1).padStart(2, '0')}</span>` : '';
  return `
    <article ${articleAttributes}>
      <button type="button" class="project-media" data-cursor-key="cursor.view" data-project="${id}" aria-label="${escapeHtml(t('projects.viewDetails'))}: ${escapeHtml(title)}">
        ${projectImage(project, title)}
        ${statusBadge(project)}
      </button>
      <div class="project-body">
        <p class="project-category">${number}${escapeHtml(t(`projects.categories.${project.category}`))}</p>
        <h3 class="project-title">${escapeHtml(title)}</h3>
        <p class="project-summary">${escapeHtml(pick(project.summary))}</p>
        ${techBadges(project)}
        <div class="project-actions">
          <button type="button" class="btn btn-primary btn-sm" data-project="${id}">${escapeHtml(t('projects.viewDetails'))}</button>
          ${linkButton('github', project.github)}
          ${linkButton('demo', project.demo)}
        </div>
      </div>
    </article>`;
}

/* ------------------------------------------------------------------ */
/* Filters + grid                                                      */
/* ------------------------------------------------------------------ */

function countFor(filter) {
  return filter === 'all' ? visibleProjects().length : visibleProjects().filter((project) => project.category === filter).length;
}

function renderFilters() {
  $('#project-filters').innerHTML = FILTERS.map(
    (filter) => `
      <button type="button" class="filter-btn" data-filter="${filter}" aria-pressed="${filter === activeFilter}">
        <span>${escapeHtml(t(`projects.filters.${filter}`))}</span><span class="filter-count">${countFor(filter)}</span>
      </button>`,
  ).join('');
}

function renderGrid() {
  const list = visibleProjects().filter((project) => activeFilter === 'all' || project.category === activeFilter);
  const grid = $('#project-grid');
  // Several projects + motion allowed: 3D scroll showcase. Otherwise: a normal card grid.
  const useShowcase = list.length > 1 && !prefersReducedMotion();
  grid.classList.toggle('is-showcase', useShowcase);
  if (useShowcase) {
    grid.innerHTML = showcaseMarkup(list);
    mountShowcase(list.length, list);
  } else {
    showcase = null;
    grid.innerHTML = list.map((project, index) => projectCard(project, index)).join('');
    observeReveals(grid);
  }
  $('#project-empty').hidden = list.length > 0;
}

/* ------------------------------------------------------------------ */
/* 3D scroll showcase                                                  */
/* The section is tall; inside it a "sticky" stage stays on screen.    */
/* Scrolling moves a progress value p (0 .. count-1) and each card is  */
/* placed in 3D according to how far it is from p.                     */
/* ------------------------------------------------------------------ */

let showcase = null;
let showcaseTicking = false;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function showcaseMarkup(list) {
  const total = String(list.length).padStart(2, '0');
  const dots = list
    .map((project, index) => `<button type="button" class="showcase-dot" data-goto="${index}" aria-label="${escapeHtml(t('projects.goTo', { n: index + 1 }))}"></button>`)
    .join('');
  return `
    <div class="showcase" style="--steps: ${list.length}" role="group" aria-roledescription="carousel" aria-label="${escapeHtml(t('projects.showcaseLabel'))}">
      <div class="showcase-sticky">
        <div class="showcase-hud">
          <p class="showcase-count" aria-hidden="true"><b data-count>01</b> / ${total}</p>
          <div class="showcase-dots">${dots}</div>
        </div>
        <div class="showcase-stage">${list.map((project, index) => projectCard(project, index, true)).join('')}</div>
        <p class="showcase-hint" aria-hidden="true">${escapeHtml(t('projects.scrollHint'))}${icon('chevron-down')}</p>
      </div>
    </div>`;
}

function mountShowcase(count, list) {
  const element = $('.showcase', $('#project-grid'));
  const cards = $$('.project-card', element);
  showcase = {
    element,
    count,
    cards,
    images: cards.map((card) => $('.project-media img', card)),
    medias: cards.map((card) => $('.project-media', card)),
    bodies: cards.map((card) => $('.project-body', card)),
    titles: cards.map((card) => $('.project-title', card)),
    accents: list.map((project, index) => project.accent || ACCENTS[index % ACCENTS.length]),
    stage: $('.showcase-stage', element),
    mx: 0,
    my: 0,
    smx: 0,
    smy: 0,
    cardHeight: 500,
    sticky: $('.showcase-sticky', element),
    dots: $$('.showcase-dot', element),
    counter: $('[data-count]', element),
    hint: $('.showcase-hint', element),
    active: -1,
    stickyTop: 0,
    cardWidth: 900,
  };
  measureShowcase();
}

function measureShowcase() {
  if (!showcase) return;
  showcase.stickyTop = parseFloat(getComputedStyle(showcase.sticky).top) || 0;
  showcase.cardWidth = showcase.cards[0]?.offsetWidth || 900;
  showcase.cardHeight = showcase.cards[0]?.offsetHeight || 500;
  updateShowcase();
}

/* Each project has its own entrance and exit style, chosen by its position in the list */
const ACCENTS = ['#2b6bff', '#00a8ff', '#6a5cff'];
const STYLES = ['coverflow', 'drop', 'zoom'];

/** Returns where one card should be, for distance d from the front (negative = already passed). */
function cardPose(style, d, width, height, narrow, side) {
  const distance = Math.abs(d);
  switch (style) {
    case 'drop': // slides up/down like a sheet, tilting back
      return {
        x: d * width * 0.05 * side,
        y: d * height * 0.95,
        z: -distance * 280,
        rx: -d * 34,
        ry: 0,
        scale: Math.max(1 - distance * 0.1, 0.7),
        opacity: clamp(1 - distance * 0.95, 0, 1),
      };
    case 'zoom': // flies in from far behind the screen and out through the camera
      return {
        x: d * width * 0.12 * side,
        y: 0,
        z: d > 0 ? -d * 720 : -d * 900,
        rx: 0,
        ry: d * 10 * side,
        scale: 1,
        opacity: d > 0 ? clamp(1 - d * 0.9, 0, 1) : clamp(1 + d * 1.7, 0, 1),
      };
    default: // coverflow: swings in from the side
      return {
        x: d * width * (narrow ? 0.98 : 0.62) * side,
        y: 0,
        z: -distance * 360,
        rx: 0,
        ry: -d * 36 * side,
        scale: Math.max(1 - distance * 0.1, 0.7),
        opacity: clamp(1 - distance * (narrow ? 1.15 : 0.75), 0, 1),
      };
  }
}

const hexToRgb = (hex) => {
  const value = parseInt(hex.replace('#', ''), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

function updateShowcase() {
  const s = showcase;
  if (!s || !s.element.isConnected) return;
  const rect = s.element.getBoundingClientRect();
  const viewport = window.innerHeight;
  if (rect.bottom < -viewport || rect.top > viewport * 2) return; // far away: nothing to do

  const travel = Math.max(rect.height - s.sticky.offsetHeight, 1);
  const progress = clamp((s.stickyTop - rect.top) / travel, 0, 1);
  const p = progress * (s.count - 1);
  const side = document.documentElement.dir === 'rtl' ? -1 : 1; // next project enters from the reading direction
  const narrow = window.innerWidth < 640; // phones: spread the cards further apart so they don't overlap

  // Ease the mouse position (interactive 3D tilt + layered image movement)
  s.smx += (s.mx - s.smx) * 0.14;
  s.smy += (s.my - s.smy) * 0.14;

  s.cards.forEach((card, index) => {
    const d = clamp(index - p, -2, 2);
    const distance = Math.abs(d);
    const pose = cardPose(STYLES[index % STYLES.length], d, s.cardWidth, s.cardHeight, narrow, side);
    const front = clamp(1 - distance, 0, 1); // 1 when this card is in front: the mouse only tilts the front card
    const tiltX = -s.smy * 5 * front;
    const tiltY = s.smx * 8 * front;

    card.style.transform = `translate3d(calc(-50% + ${pose.x.toFixed(1)}px), calc(-50% + ${pose.y.toFixed(1)}px), ${pose.z.toFixed(1)}px) rotateX(${(pose.rx + tiltX).toFixed(2)}deg) rotateY(${(pose.ry + tiltY).toFixed(2)}deg) scale(${pose.scale.toFixed(3)})`;
    card.style.opacity = pose.opacity.toFixed(3);
    card.style.zIndex = String(100 - Math.round(distance * 10));
    card.style.visibility = pose.opacity < 0.01 ? 'hidden' : 'visible';
    card.inert = distance > 0.5; // only the front card can be focused or clicked

    // Layers move independently: picture, text block and title each at their own speed
    const media = s.medias[index];
    if (media) media.style.clipPath = `circle(${Math.max(8, 118 - distance * 95).toFixed(1)}% at 50% 50%)`; // circular image reveal
    const image = s.images[index];
    if (image) {
      image.style.transform = `translate3d(${(-d * 28 * side - s.smx * 14 * front).toFixed(1)}px, ${(-s.smy * 10 * front).toFixed(1)}px, 0) scale(1.14)`;
      image.style.filter = distance > 0.02 ? `grayscale(${clamp(distance * 1.2, 0, 1).toFixed(2)})` : 'none'; // grayscale to colour
    }
    const body = s.bodies[index];
    if (body) body.style.transform = `translate3d(${(-d * 46 * side).toFixed(1)}px, 0, 0)`;
    const title = s.titles[index];
    if (title) title.style.transform = `translate3d(${(d * 26 * side).toFixed(1)}px, 0, 0)`;
  });

  // Background glow changes colour from project to project
  const from = Math.floor(p);
  const to = Math.min(from + 1, s.count - 1);
  const mix = p - from;
  const a = hexToRgb(s.accents[from]);
  const b = hexToRgb(s.accents[to]);
  const rgb = a.map((channel, i) => Math.round(channel + (b[i] - channel) * mix));
  s.sticky.style.setProperty('--stage-accent', `rgb(${rgb.join(',')})`);

  const active = Math.round(p);
  if (active !== s.active) {
    s.active = active;
    s.counter.textContent = String(active + 1).padStart(2, '0');
    s.dots.forEach((dot, index) => (index === active ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
  }
  s.hint.classList.toggle('is-hidden', p > 0.15);

  // Keep easing toward the mouse until it settles
  if (Math.abs(s.mx - s.smx) + Math.abs(s.my - s.smy) > 0.004) scheduleShowcase();
}

function scheduleShowcase() {
  if (showcaseTicking || !showcase) return;
  showcaseTicking = true;
  window.requestAnimationFrame(() => {
    showcaseTicking = false;
    updateShowcase();
  });
}

function goToProject(index) {
  const s = showcase;
  if (!s) return;
  const rect = s.element.getBoundingClientRect();
  const travel = Math.max(rect.height - s.sticky.offsetHeight, 1);
  const fraction = s.count > 1 ? index / (s.count - 1) : 0;
  scrollToY(window.scrollY + rect.top - s.stickyTop + fraction * travel);
}

function setFilter(filter) {
  if (filter === activeFilter) return;
  activeFilter = filter;
  $$('.filter-btn').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));

  const grid = $('#project-grid');
  if (prefersReducedMotion()) {
    renderGrid();
    return;
  }
  grid.classList.add('is-swapping');
  window.setTimeout(() => {
    renderGrid();
    grid.classList.remove('is-swapping');
  }, 180);
}

/* ------------------------------------------------------------------ */
/* Details window                                                      */
/* ------------------------------------------------------------------ */

function modalLinkRow(kind, url) {
  const safe = safeUrl(url);
  const labelIcon = kind === 'github' ? 'github' : 'external-link';
  const value = safe
    ? `<a href="${escapeHtml(safe)}" target="_blank" rel="noopener noreferrer">${escapeHtml(safe)}</a>`
    : `<span class="is-muted">${escapeHtml(t('projects.modal.notAvailable'))}</span>`;
  return `<li class="link-row"><span class="link-row-label">${icon(labelIcon)}${escapeHtml(t(`projects.${kind}`))}</span>${value}</li>`;
}

function modalContent(project) {
  const title = pick(project.title);
  const features = project.features ? (project.features[getLanguage()] ?? project.features.en ?? []) : [];
  const screenshots = (project.screenshots || []).map(safeUrl).filter(Boolean);
  const videos = (project.videos || []).map(safeUrl).filter(Boolean);
  const screenshotSlides = buildSlides({ screenshots });
  return `
    <div class="modal-hero">${projectImage(project, title)}</div>
    <div class="modal-content">
      <div class="modal-meta">
        <span class="badge">${escapeHtml(t(`projects.categories.${project.category}`))}</span>
        ${statusBadge(project)}
      </div>
      <h2 id="modal-title">${escapeHtml(title)}</h2>
      <p>${escapeHtml(pick(project.description))}</p>

      ${
        features.length
          ? `<h3>${escapeHtml(t('projects.modal.features'))}</h3><ul class="check-list">${features
              .map((feature) => `<li>${escapeHtml(feature)}</li>`)
              .join('')}</ul>`
          : ''
      }

      <h3>${escapeHtml(t('projects.modal.technologies'))}</h3>
      ${techBadges(project)}

      <h3>${escapeHtml(t('projects.modal.screenshots'))}</h3>
      ${
        screenshots.length
          ? galleryMarkup(screenshotSlides, title)
          : `<p class="notice">${escapeHtml(t('projects.modal.screenshotsEmpty'))}</p>`
      }

      <h3>${escapeHtml(t('projects.modal.videos'))}</h3>
      ${
        videos.length
          ? `<div class="project-video-grid">${videos
              .map(
                (src, index) =>
                  `<video controls preload="metadata" aria-label="${escapeHtml(
                    t('projects.modal.videoAlt', { title, n: index + 1 }),
                  )}" src="${escapeHtml(src)}"></video>`,
              )
              .join('')}</div>`
          : `<p class="notice">${escapeHtml(t('projects.modal.videosEmpty'))}</p>`
      }

      <h3>${escapeHtml(t('projects.modal.links'))}</h3>
      <ul class="link-rows">
        ${modalLinkRow('github', project.github)}
        ${modalLinkRow('demo', project.demo)}
      </ul>
    </div>`;
}

function initModal() {
  const modal = $('#project-modal');
  const body = $('#modal-body');
  const root = document.documentElement;
  let closing = false;
  let stopGallery = null;

  const renderModal = () => {
    const project = findProject(openProjectId);
    if (project) {
      stopGallery?.();
      body.innerHTML = modalContent(project);
      stopGallery = initGallery(body);
    }
  };

  const openModal = (id) => {
    if (!findProject(id)) return;
    openProjectId = id;
    renderModal();
    $('.modal-card', modal).scrollTop = 0;
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
    root.classList.add('no-scroll');
  };

  const finishClose = () => {
    stopGallery?.();
    stopGallery = null;
    modal.classList.remove('is-closing');
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
    root.classList.remove('no-scroll');
    openProjectId = null;
    closing = false;
  };

  const closeModal = () => {
    if (closing || !modal.open) return;
    closing = true;
    if (prefersReducedMotion()) {
      finishClose();
      return;
    }
    modal.classList.add('is-closing');
    window.setTimeout(finishClose, 200);
  };

  // Delegated clicks for "View Details" and "link not added yet"
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const opener = target.closest('[data-project]');
    if (opener) {
      openModal(opener.dataset.project);
      return;
    }
    const unavailable = target.closest('[data-unavailable]');
    if (unavailable) {
      showToast(t(`projects.${unavailable.dataset.unavailable}Unavailable`));
    }
  });

  $('#modal-close').addEventListener('click', closeModal);
  // Clicking the dark backdrop (outside the card) closes the window
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
  // The Esc key: run our closing animation instead of closing instantly
  modal.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeModal();
  });

  window.addEventListener(LANGUAGE_EVENT, () => {
    if (openProjectId) renderModal();
  });
}

/* ------------------------------------------------------------------ */

export function initProjects() {
  renderFilters();
  renderGrid();

  window.addEventListener('scroll', scheduleShowcase, { passive: true });
  // Mouse over the showcase tilts the front card and shifts its layers (mouse only)
  document.addEventListener(
    'pointermove',
    (event) => {
      if (!showcase || event.pointerType !== 'mouse') return;
      const box = showcase.stage.getBoundingClientRect();
      if (event.clientY < box.top || event.clientY > box.bottom) return;
      showcase.mx = clamp(((event.clientX - box.left) / box.width - 0.5) * 2, -1, 1);
      showcase.my = clamp(((event.clientY - box.top) / box.height - 0.5) * 2, -1, 1);
      scheduleShowcase();
    },
    { passive: true },
  );
  window.addEventListener('resize', measureShowcase);
  document.addEventListener('click', (event) => {
    const dot = event.target instanceof Element ? event.target.closest('[data-goto]') : null;
    if (dot) goToProject(Number(dot.dataset.goto));
  });

  $('#project-filters').addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest('[data-filter]') : null;
    if (button) setFilter(button.dataset.filter);
  });

  initModal();

  window.addEventListener(LANGUAGE_EVENT, () => {
    renderFilters();
    renderGrid();
  });
}
