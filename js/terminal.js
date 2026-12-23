/**
 * js/terminal.js
 * A SIMULATED terminal. It only understands the commands listed below and
 * prints text. It never runs real commands and has no shell access.
 */
import { site } from './data/site.js';
import { skillCategories } from './data/skills.js';
import { projects } from './data/projects.js';
import { $ } from './utils.js';
import { t, pick, LANGUAGE_EVENT } from './language.js';

const COMMAND_NAMES = ['help', 'about', 'skills', 'projects', 'contact', 'github', 'linkedin', 'clear'];
const MAX_LINES = 300;

export function initTerminal() {
  const output = $('#terminal-output');
  const form = $('#terminal-form');
  const input = $('#terminal-input');
  const chips = $('#terminal-chips');
  const windowElement = $('#terminal');

  const history = [];
  let historyIndex = 0;
  let pristine = true; // true until the visitor runs a command (lets us re-translate the welcome text)

  /* ----- Printing ----- */
  function print(text, className = '') {
    const line = document.createElement('div');
    line.className = `terminal-line ${className}`.trim();
    line.setAttribute('dir', 'auto');
    line.textContent = text; // textContent (never innerHTML) keeps output safe
    output.appendChild(line);
    while (output.childElementCount > MAX_LINES) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
  }

  const printAll = (lines, className) => lines.forEach((line) => print(line, className));

  function printWelcome() {
    printAll(t('terminal.out.welcome'), 'is-muted');
  }

  /* ----- Opening links ----- */
  function openLink(label, url) {
    print(t('terminal.out.opening', { target: label }), 'is-accent');
    print(t('terminal.out.openFallback', { url }), 'is-muted');
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  /* ----- Commands (each returns nothing; they print) ----- */
  const commands = {
    help() {
      print(t('terminal.out.helpTitle'), 'is-accent');
      COMMAND_NAMES.forEach((name) => print(`  ${name.padEnd(10)} ${t(`terminal.out.commands.${name}`)}`));
    },
    about() {
      print(`${pick(site.name)} | ${t('terminal.out.title')}`, 'is-accent');
      print(pick(site.summary));
    },
    skills() {
      skillCategories.forEach((category) => {
        const names = category.skills.map((skill) => {
          const label = pick(skill.name);
          return skill.level === 'learning' ? `${label} (${t('terminal.out.learningTag')})` : label;
        });
        print(`${pick(category.title)}: ${names.join(', ')}`);
      });
    },
    projects() {
      const list = projects.filter((project) => project && project.visible !== false);
      if (!list.length) {
        print(t('terminal.out.noProjects'), 'is-muted');
        return;
      }
      list.forEach((project, index) => {
        print(`${index + 1}. ${pick(project.title)} [${t(`projects.categories.${project.category}`)}, ${t(`projects.status.${project.status || 'completed'}`)}]`);
        print(`   ${(project.technologies || []).join(', ')}`, 'is-muted');
      });
    },
    contact() {
      print(`${t('contact.emailLabel')}:    ${site.email}`);
      print(`${t('contact.phoneLabel')}: ${site.phoneDisplay}`);
      print(`${t('contact.locationLabel')}: ${pick(site.location)}`);
    },
    github() {
      openLink('GitHub', site.github);
    },
    linkedin() {
      openLink('LinkedIn', site.linkedin);
    },
    clear() {
      output.textContent = '';
    },
  };

  /* ----- Running a command ----- */
  function run(rawInput) {
    const text = rawInput.trim();
    pristine = false;
    if (!text) return;

    print(text, 'is-command');
    if (history.at(-1) !== text) history.push(text);
    historyIndex = history.length;

    const name = text.toLowerCase().split(/\s+/)[0];
    if (Object.prototype.hasOwnProperty.call(commands, name)) {
      commands[name]();
    } else {
      // Only echo a short, plain-text version of what was typed.
      print(t('terminal.out.notFound', { cmd: text.slice(0, 40) }), 'is-error');
      print(t('terminal.out.hint'), 'is-muted');
    }
  }

  /* ----- Events ----- */
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
    input.value = '';
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (historyIndex > 0) historyIndex -= 1;
      input.value = history[historyIndex] ?? '';
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex < history.length) historyIndex += 1;
      input.value = history[historyIndex] ?? '';
    } else if (event.key === 'Tab') {
      // Tab completes a command name
      const typed = input.value.trim().toLowerCase();
      const match = typed && COMMAND_NAMES.find((name) => name.startsWith(typed));
      if (match) {
        event.preventDefault();
        input.value = match;
      }
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault();
      commands.clear();
    }
  });

  // Clicking anywhere in the terminal focuses the input on desktop (not on touch, to avoid popping up the keyboard)
  windowElement.addEventListener('click', (event) => {
    if (window.matchMedia('(pointer: fine)').matches && event.target === output) input.focus();
  });

  /* ----- Quick command buttons (handy on phones) ----- */
  function renderChips() {
    chips.innerHTML = '';
    COMMAND_NAMES.forEach((name) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip-btn';
      button.textContent = name;
      button.addEventListener('click', () => run(name));
      chips.appendChild(button);
    });
  }

  renderChips();
  printWelcome();

  window.addEventListener(LANGUAGE_EVENT, () => {
    if (pristine) {
      output.textContent = '';
      printWelcome();
    }
  });
}
