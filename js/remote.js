/**
 * js/remote.js
 * Optional connection to the admin panel's database (PHP + MySQL).
 *
 * Before the page is drawn we ask  api/content.php  for the projects, skills
 * and experience you manage in the admin panel. If that works, those lists
 * REPLACE the ones from js/data/*.js. If it does not work (static hosting,
 * no PHP, database off, opening index.html directly) nothing changes and the
 * website keeps using js/data/*.js. So the portfolio can never break because of it.
 */
import { projects } from './data/projects.js';
import { skillCategories } from './data/skills.js';
import { experience } from './data/experience.js';

let backendOn = false;
export const isBackendOn = () => backendOn;

/** Replaces the contents of an exported array without changing the array itself. */
const replace = (target, source) => target.splice(0, target.length, ...source);

export async function loadRemoteContent(timeoutMs = 2500) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch('api/content.php', { cache: 'no-store', signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) return false;
    const data = await response.json();
    if (!data || data.ok !== true || data.installed !== true) return false;
    if (Array.isArray(data.projects)) replace(projects, data.projects);
    if (Array.isArray(data.skillCategories)) replace(skillCategories, data.skillCategories);
    if (Array.isArray(data.experience)) replace(experience, data.experience);
    backendOn = true;
    return true;
  } catch {
    return false; // no backend: the static data files are used
  } finally {
    window.clearTimeout(timer);
  }
}
