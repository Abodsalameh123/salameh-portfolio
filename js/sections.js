/**
 * js/sections.js
 * Renders the data-driven sections from the files in js/data/:
 * facts (About), skills, experience, education and certificates.
 * Sections with nothing to show are hidden together with their menu link.
 */
import { skillCategories } from './data/skills.js';
import { experience } from './data/experience.js';
import { certificates } from './data/certificates.js';
import { site } from './data/site.js';
import { $, $$, escapeHtml, safeUrl } from './utils.js';
import { icon } from './icons.js';
import { t, pick, getLanguage, LANGUAGE_EVENT, translateDocument } from './language.js';
import { observeReveals, observeCounters } from './animations.js';
import { projects } from './data/projects.js';

/** Shows or hides a whole section and its navigation item. */
function toggleSection(id, hasContent) {
  const section = document.getElementById(id);
  if (section) section.hidden = !hasContent;
  $$(`[data-nav-item="${id}"]`).forEach((item) => {
    item.hidden = !hasContent;
  });
}

/** Honest numbers taken from your own data files (no invented achievements). */
function renderStats() {
  const list = $('#stats');
  if (!list) return;
  const technologies = new Set(skillCategories.flatMap((category) => category.skills.map((skill) => pick(skill.name))));
  const items = [
    { value: projects.filter((project) => project && project.visible !== false).length, key: 'projects' },
    { value: technologies.size, key: 'technologies' },
    { value: skillCategories.length, key: 'areas' },
  ];
  list.innerHTML = items
    .map((item) => `<li class="stat"><span class="stat-num" data-count="${item.value}">0</span><span class="stat-label">${escapeHtml(t(`about.stats.${item.key}`))}</span></li>`)
    .join('');
  observeCounters(list);
}

function renderSkills() {
  const grid = $('#skills-grid');
  grid.innerHTML = skillCategories
    .map(
      (category, index) => `
      <article class="skill-group card reveal" style="--reveal-delay: ${index * 80}ms; --category-index: ${index}">
        <div class="skill-group-header">
          <span class="skill-category-icon">${icon(category.icon)}</span>
          <div>
            <span class="skill-category-count">${category.skills.length.toString().padStart(2, '0')}</span>
            <h3>${escapeHtml(pick(category.title))}</h3>
          </div>
        </div>
        <ul class="skill-list">
          ${category.skills
            .map(
              (skill, skillIndex) => `
            <li class="skill-card" data-tilt style="--i: ${skillIndex}; --skill-level: ${skill.level === 'learning' ? 50 : 100}">
              <div class="skill-card-top">
                <span class="skill-icon">${icon(skill.icon)}</span>
                <span class="skill-orbit" aria-hidden="true"><span></span></span>
              </div>
              <div class="skill-card-main">
                <span class="skill-name">${escapeHtml(pick(skill.name))}</span>
                ${skill.level === 'learning' ? `<span class="skill-note">${escapeHtml(t('skills.learning'))}</span>` : `<span class="skill-state">${escapeHtml(t('skills.active'))}</span>`}
              </div>
              <div class="skill-meter" aria-hidden="true"><span></span></div>
            </li>`,
            )
            .join('')}
        </ul>
      </article>`,
    )
    .join('');
  observeReveals(grid);
}

/** Decorative scrolling strip of technology names (moved by js/animations.js). */
function renderMarquee() {
  const track = $('#marquee-track');
  if (!track) return;
  const names = skillCategories.flatMap((category) => category.skills.map((skill) => ({ name: pick(skill.name), icon: skill.icon })));
  if (!names.length) return;
  const set = names.map((item) => `<span class="marquee-item">${icon(item.icon)}${escapeHtml(item.name)}</span>`).join('');
  const group = set.repeat(Math.max(1, Math.ceil(14 / names.length)));
  track.innerHTML = group + group; // two identical halves: the animation wraps seamlessly
}

function renderExperience() {
  const list = $('#experience-list');
  // An entry needs a title to be shown; empty entries are skipped automatically.
  const entries = experience.filter((entry) => entry && pick(entry.title).trim());
  toggleSection('experience', entries.length > 0);

  list.innerHTML = entries
    .map((entry, index) => {
      const number = String(index + 1).padStart(2, '0');
      const period = pick(entry.period);
      const organization = pick(entry.organization);
      const description = pick(entry.description);
      const highlights = entry.highlights ? (entry.highlights[getLanguage()] ?? entry.highlights.en ?? []) : [];
      const tags = Array.isArray(entry.tags) ? entry.tags.filter(Boolean) : [];
      return `
      <li class="xp-item" data-xp-item style="--i: ${index}">
        <div class="xp-side" aria-hidden="true"><span class="xp-bignum" data-xp-bignum>${number}</span></div>
        <div class="xp-node" aria-hidden="true"><span class="xp-node-ring"></span><span class="xp-node-dot"></span></div>
        <article class="xp-card" data-xp-card>
          <div class="xp-tilt" data-xp-tilt>
            <span class="xp-orb" aria-hidden="true"></span>
            <span class="xp-glare" aria-hidden="true"></span>
            <header class="xp-head xp-part">
              <span class="xp-step">${escapeHtml(t('experience.step'))} ${number}</span>
              ${period ? `<span class="xp-period">${escapeHtml(period)}</span>` : ''}
            </header>
            <h3 class="xp-title xp-part">${escapeHtml(pick(entry.title))}</h3>
            ${organization ? `<p class="xp-org xp-part">${escapeHtml(organization)}</p>` : ''}
            ${description ? `<p class="xp-desc xp-part">${escapeHtml(description)}</p>` : ''}
            ${highlights.length ? `<ul class="xp-points">${highlights.map((item) => `<li class="xp-part">${escapeHtml(item)}</li>`).join('')}</ul>` : ''}
            ${tags.length ? `<ul class="xp-tags">${tags.map((tag) => `<li class="xp-part">${escapeHtml(tag)}</li>`).join('')}</ul>` : ''}
          </div>
        </article>
      </li>`;
    })
    .join('');
  window.dispatchEvent(new CustomEvent('portfolio:experience-rendered'));
}

function renderCertificates() {
  const grid = $('#certificate-list');
  const entries = certificates.filter((entry) => entry && pick(entry.title).trim());
  toggleSection('certificates', entries.length > 0);

  grid.innerHTML = entries
    .map((entry, index) => {
      const url = safeUrl(entry.credentialUrl);
      const image = safeUrl(entry.image);
      const issued = pick(entry.issueDate);
      return `
      <article class="cert-card card reveal" style="--reveal-delay: ${index * 80}ms">
        ${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(pick(entry.title))}" loading="lazy" decoding="async" width="640" height="400" />` : ''}
        <div class="cert-body">
          <h3>${escapeHtml(pick(entry.title))}</h3>
          ${pick(entry.provider) ? `<p>${escapeHtml(pick(entry.provider))}</p>` : ''}
          ${issued ? `<p>${escapeHtml(t('certificates.issued'))}: ${escapeHtml(issued)}</p>` : ''}
          ${
            url
              ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(
                  t('certificates.viewCredential'),
                )}</span>${icon('external-link')}</a>`
              : ''
          }
        </div>
      </article>`;
    })
    .join('');
  observeReveals(grid);
}

/** The two kinetic text bands are translated too (they used to be fixed English text). */
function renderBands() {
  $$('[data-band-key]').forEach((band) => {
    const words = t(band.dataset.bandKey);
    if (!Array.isArray(words)) return;
    const separator = band.dataset.bandSep || ' — ';
    const unit = words.join(separator) + separator;
    const span = $('.band-track span', band);
    if (span) span.textContent = unit.repeat(3);
  });
}

function renderAll() {
  renderBands();
  renderStats();
  renderSkills();
  renderMarquee();
  renderExperience();
  renderCertificates();
}

export function initSections() {
  renderAll();
  window.addEventListener(LANGUAGE_EVENT, renderAll);
}
