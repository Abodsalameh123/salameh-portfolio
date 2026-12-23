/**
 * js/cv.js
 * Wires every [data-cv-link] button to your CV file. If the PDF is missing,
 * the buttons show a friendly message instead of a broken download, and a
 * hint for you appears in the browser console (press F12 to see it).
 */
import { site } from './data/site.js';
import { $$, showToast } from './utils.js';
import { t } from './language.js';

async function cvFileExists() {
  try {
    const response = await fetch(site.cvPath, { method: 'HEAD', cache: 'no-store' });
    const type = response.headers.get('content-type') || '';
    return response.ok && !type.includes('text/html');
  } catch {
    return false;
  }
}

export async function initCv() {
  const buttons = $$('[data-cv-link]');
  buttons.forEach((button) => {
    button.href = site.cvPath;
    button.setAttribute('download', site.cvDownloadName);
  });

  if (await cvFileExists()) return;

  console.warn(`[Portfolio] CV not found. Place your PDF at "${site.cvPath}" so the Download CV buttons work.`);
  buttons.forEach((button) => {
    button.classList.add('is-missing');
    button.removeAttribute('download');
    button.addEventListener('click', (event) => {
      event.preventDefault();
      showToast(t('cv.missing'), { type: 'warning', duration: 5000 });
    });
  });
}
