/**
 * js/data/skills.js
 * ---------------------------------------------------------------
 * Edit this file to change the Skills section. No HTML changes needed.
 *
 * Each skill:
 *   name  : text (or { en, ar } if it needs translating)
 *   icon  : one of the icon names in js/icons.js
 *   level : optional. Use 'learning' to show a "Learning" badge.
 *           Leave it out for skills you already use in projects.
 *
 * There are intentionally no percentages: they are subjective and can
 * mislead recruiters. Honest labels are more professional.
 *
 * NOTE: Node.js and MongoDB are marked 'learning' as requested. If you
 * already use them, delete the `level` line. If you don't want to list
 * them yet, delete the whole line for that skill.
 */
export const skillCategories = [
  {
    id: 'frontend',
    icon: 'code',
    title: { en: 'Frontend', ar: 'الواجهة الأمامية' },
    skills: [
      { name: 'HTML5', icon: 'html' },
      { name: 'CSS3', icon: 'css' },
      { name: 'JavaScript', icon: 'js' },
      { name: 'jQuery', icon: 'code' },
      { name: { en: 'Responsive Web Design', ar: 'تصميم الويب المتجاوب' }, icon: 'responsive' },
{ name: 'React', icon: 'react', level: 'learning' },
    ],
  },
  {
    id: 'backend',
    icon: 'server',
    title: { en: 'Backend', ar: 'الواجهة الخلفية' },
    skills: [
      { name: 'PHP', icon: 'server' },
      { name: { en: 'MVC PHP', ar: 'MVC PHP' }, icon: 'layers' },
      { name: 'Laravel', icon: 'hexagon', level: 'learning' },
      { name: 'REST APIs', icon: 'link' },
    ],
  },
  {
    id: 'database',
    icon: 'database',
    title: { en: 'Database', ar: 'قواعد البيانات' },
    skills: [
      { name: 'MySQL', icon: 'database' },
      { name: 'PostgreSQL', icon: 'layers', level: 'learning' },
    ],
  },
  {
    id: 'tools',
    icon: 'wrench',
    title: { en: 'Tools', ar: 'الأدوات' },
    skills: [
      { name: 'Git', icon: 'git-branch' },
      { name: 'GitHub', icon: 'github' },
      { name: 'VS Code', icon: 'file-code' },
      { name: 'Postman', icon: 'link' },
      { name: 'XAMPP', icon: 'box' },
    ],
  },
];
