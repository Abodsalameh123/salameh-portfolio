/**
 * js/gallery.js
 * ---------------------------------------------------------------
 * The project gallery slider shown at the top of a project window.
 * Slides can be images or videos (an uploaded .mp4/.webm file, a YouTube or
 * Vimeo link). Features: arrows, thumbnails, swipe, keyboard arrows (mirrored
 * in Arabic), fullscreen, captions, and the video stops when you leave a slide
 * or close the window. Videos and embeds only load when their slide is shown.
 */
import { escapeHtml, safeUrl, prefersReducedMotion } from './utils.js';

const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;
const ICON = {
  prev: svg('<path d="m15 18-6-6 6-6"/>'),
  next: svg('<path d="m9 18 6-6-6-6"/>'),
  full: svg('<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>'),
  play: svg('<path d="M7 4v16l13-8z" fill="currentColor"/>'),
};
import { t, pick } from './language.js';

const LOCAL_PATH = /^(assets\/|\.\/assets\/|\/assets\/)/i;

/** Only normal web links or files from this site are allowed as media. */
function safeMedia(url) {
  if (typeof url !== 'string') return '';
  if (LOCAL_PATH.test(url)) return url;
  return /^https?:\/\//i.test(url) ? safeUrl(url) : '';
}

/** Turns a YouTube / Vimeo link into its embed address, or '' for any other site. */
function embedUrl(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?rel=0`;
    if (host.endsWith('youtube.com')) {
      const id = u.searchParams.get('v') || (/^\/(embed|shorts)\//.test(u.pathname) ? u.pathname.split('/')[2] : '');
      return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : '';
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = u.pathname.split('/').filter(Boolean).pop();
      return /^\d+$/.test(id || '') ? `https://player.vimeo.com/video/${id}` : '';
    }
  } catch { /* not a valid address */ }
  return '';
}

/** Cleans the list: valid links only, each slide gets a kind (image | file | embed). */
export function buildSlides(project) {
  const raw = [];
  if (project.image) raw.push({ type: 'image', url: project.image, caption: null });
  (project.media || []).forEach((item) => raw.push(item));
  (project.screenshots || []).forEach((url) => raw.push({ type: 'image', url, caption: null }));
  (project.videos || []).forEach((url) => raw.push({ type: 'video', url, caption: null }));
  return raw
    .map((item) => {
      const url = safeMedia(item?.url);
      if (!url) return null;
      if (item.type === 'video') {
        const embed = embedUrl(url);
        if (embed) return { kind: 'embed', url: embed, caption: item.caption };
        // Any other video link must be a direct video file
        return /\.(mp4|webm|mov)(\?|$)/i.test(url) ? { kind: 'file', url, caption: item.caption } : null;
      }
      return { kind: 'image', url, caption: item.caption };
    })
    .filter(Boolean);
}

export function galleryMarkup(slides, title) {
  const many = slides.length > 1;
  const caption = (slide) => (slide.caption ? pick(slide.caption) : '');
  return `
  <div class="gallery" data-gallery data-count="${slides.length}" role="region" aria-roledescription="carousel" aria-label="${escapeHtml(t('projects.gallery.label', { title }))}">
    <div class="g-stage" data-stage>
      <div class="g-track" data-track>
        ${slides
          .map(
            (slide, i) => `<figure class="g-slide ${i === 0 ? 'is-active' : ''}" data-slide="${i}" data-kind="${slide.kind}" ${i === 0 ? '' : 'aria-hidden="true"'}>
              <div class="g-media" ${slide.kind === 'image' ? `style="--bg: url('${escapeHtml(slide.url)}')"` : ''}>
                ${slide.kind === 'image' ? `<img src="${escapeHtml(slide.url)}" alt="${escapeHtml(caption(slide) || t('projects.modal.screenshotAlt', { title, n: i + 1 }))}" ${i === 0 ? '' : 'loading="lazy"'} decoding="async" draggable="false" />` : `<div class="g-video-holder" data-src="${escapeHtml(slide.url)}" data-kind="${slide.kind}"></div>`}
              </div>
              ${caption(slide) ? `<figcaption>${escapeHtml(caption(slide))}</figcaption>` : ''}
            </figure>`,
          )
          .join('')}
      </div>
      ${many ? `<button class="g-nav g-prev" type="button" data-dir="-1" aria-label="${escapeHtml(t('projects.gallery.prev'))}">${ICON.prev}</button><button class="g-nav g-next" type="button" data-dir="1" aria-label="${escapeHtml(t('projects.gallery.next'))}">${ICON.next}</button>` : ''}
      <button class="g-full" type="button" data-full aria-label="${escapeHtml(t('projects.gallery.fullscreen'))}">${ICON.full}</button>
      ${many ? `<span class="g-count" data-count-label aria-live="polite">1 / ${slides.length}</span>` : ''}
    </div>
    ${many ? `<div class="g-thumbs" data-thumbs role="tablist">${slides
      .map((slide, i) => `<button class="g-thumb ${i === 0 ? 'is-active' : ''}" type="button" role="tab" data-go="${i}" aria-label="${escapeHtml(t('projects.gallery.goTo', { n: i + 1 }))}" ${slide.kind === 'image' ? `style="background-image:url('${escapeHtml(slide.url)}')"` : ''}>${slide.kind === 'image' ? '' : `<span class="g-play">${ICON.play}</span>`}</button>`)
      .join('')}</div>` : ''}
    <div class="g-lightbox" data-lightbox aria-hidden="true" role="dialog" aria-modal="true">
      <button type="button" class="g-lightbox-close" data-lightbox-close aria-label="Close">&times;</button>
      <img src="" alt="" data-lightbox-image />
    </div>
  </div>`;
}

/** Wires one gallery. Returns a function that stops videos and removes listeners. */
export function initGallery(root) {
  const gallery = root.querySelector('[data-gallery]');
  if (!gallery) return () => {};
  const slides = Array.from(gallery.querySelectorAll('.g-slide'));
  const thumbs = Array.from(gallery.querySelectorAll('.g-thumb'));
  const stage = gallery.querySelector('[data-stage]');
  const label = gallery.querySelector('[data-count-label]');
  const lightbox = gallery.querySelector('[data-lightbox]');
  const lightboxImage = gallery.querySelector('[data-lightbox-image]');
  const reduced = prefersReducedMotion();
  const rtl = () => document.documentElement.dir === 'rtl';
  let index = 0;
  let timer = null;

  const stopMedia = (slide) => {
    slide.querySelectorAll('video').forEach((video) => video.pause());
    const holder = slide.querySelector('.g-video-holder[data-kind="embed"]');
    if (holder) holder.innerHTML = ''; // removing the iframe stops YouTube/Vimeo
  };
  const startMedia = (slide) => {
    const holder = slide.querySelector('.g-video-holder');
    if (!holder || holder.firstChild) return;
    const src = holder.dataset.src;
    holder.innerHTML = holder.dataset.kind === 'embed'
      ? `<iframe src="${escapeHtml(src)}" title="Video" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`
      : `<video src="${escapeHtml(src)}" controls playsinline preload="metadata"></video>`;
  };

  const go = (next) => {
    const count = slides.length;
    const target = (next + count) % count;
    if (target === index && slides[index].classList.contains('is-active')) return;
    const direction = target > index || (index === count - 1 && target === 0) ? 1 : -1;
    stopMedia(slides[index]);
    slides[index].classList.remove('is-active');
    slides[index].setAttribute('aria-hidden', 'true');
    index = target;
    const slide = slides[index];
    slide.style.setProperty('--from', `${direction * (rtl() ? -1 : 1) * 60}px`);
    slide.classList.add('is-active');
    slide.removeAttribute('aria-hidden');
    startMedia(slide);
    thumbs.forEach((thumb, i) => {
      thumb.classList.toggle('is-active', i === index);
      thumb.setAttribute('aria-selected', String(i === index));
    });
    thumbs[index]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced ? 'auto' : 'smooth' });
    if (label) label.textContent = `${index + 1} / ${count}`;
  };
  startMedia(slides[0]);

  const stopAuto = () => {
    if (timer) window.clearInterval(timer);
    timer = null;
  };
  const startAuto = () => {
    stopAuto();
    if (reduced || slides.length < 2 || document.hidden) return;
    timer = window.setInterval(() => go(index + 1), 4000);
  };
  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImage?.removeAttribute('src');
    startAuto();
  };
  const openLightbox = (image) => {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt;
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    lightbox.querySelector('[data-lightbox-close]')?.focus();
    stopAuto();
  };

  const onClick = (event) => {
    const dir = event.target.closest('[data-dir]');
    if (dir) return go(index + Number(dir.dataset.dir));
    const jump = event.target.closest('[data-go]');
    if (jump) return go(Number(jump.dataset.go));
    if (event.target.closest('[data-lightbox-close]')) return closeLightbox();
    const image = event.target.closest('.g-slide[data-kind="image"] img');
    if (image) return openLightbox(image);
    if (event.target.closest('[data-full]')) {
      if (document.fullscreenElement) document.exitFullscreen();
      else stage.requestFullscreen?.().catch(() => {});
    }
  };
  gallery.addEventListener('click', onClick);
  gallery.addEventListener('mouseenter', stopAuto);
  gallery.addEventListener('mouseleave', startAuto);
  document.addEventListener('visibilitychange', startAuto);
  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  // Keyboard: arrows move between slides (mirrored in Arabic)
  const onKey = (event) => {
    if (event.key === 'Escape' && lightbox?.classList.contains('is-open')) {
      closeLightbox();
      return;
    }
    if (!gallery.isConnected || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (event.target.closest('input, textarea, select')) return;
    event.preventDefault();
    const forward = (event.key === 'ArrowRight') !== rtl();
    go(index + (forward ? 1 : -1));
  };
  document.addEventListener('keydown', onKey);

  // Swipe / drag on the stage (not on a playing video's controls)
  let startX = null;
  const onDown = (event) => {
    if (event.target.closest('video, iframe, .g-nav, .g-full')) return;
    startX = event.clientX;
  };
  const onUp = (event) => {
    if (startX === null) return;
    const delta = event.clientX - startX;
    startX = null;
    if (Math.abs(delta) > 45) go(index + (delta < 0 ? 1 : -1) * (rtl() ? -1 : 1));
  };
  stage.addEventListener('pointerdown', onDown);
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', () => { startX = null; });
  startAuto();

  return () => {
    stopAuto();
    slides.forEach(stopMedia);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', startAuto);
    gallery.removeEventListener('click', onClick);
    gallery.removeEventListener('mouseenter', stopAuto);
    gallery.removeEventListener('mouseleave', startAuto);
  };
}
