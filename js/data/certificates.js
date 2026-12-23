/**
 * js/data/certificates.js
 * ---------------------------------------------------------------
 * Certificates and courses. The list is EMPTY on purpose: nothing was
 * provided, so nothing is invented. While it is empty, the whole
 * Certificates section and its menu link are hidden automatically.
 *
 * To add one, paste an object like this inside the array below:
 *
 *   {
 *     title:         { en: 'Responsive Web Design', ar: 'تصميم الويب المتجاوب' },
 *     provider:      { en: 'freeCodeCamp', ar: 'freeCodeCamp' },
 *     issueDate:     'March 2026',                 // text or { en, ar }
 *     credentialUrl: 'https://example.com/verify', // '' if there is no link
 *     image:         'assets/images/certificates/web-design.jpg', // '' for none
 *   },
 *
 * (The example above is only a format sample. Only add certificates you
 * really earned.)
 */
export const certificates = [];
