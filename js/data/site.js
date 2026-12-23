/**
 * js/data/site.js
 * ---------------------------------------------------------------
 * Your personal information lives here. Change a value once and it
 * updates everywhere on the website (hero, contact, terminal, links).
 *
 * Text that must exist in both languages is written as { en, ar }.
 */

// localStorage keys. (The tiny script in the <head> of index.html and
// 404.html uses the same strings, so change them in all places or not at all.)
export const STORAGE_KEYS = {
  theme: 'portfolio:theme',
  language: 'portfolio:lang',
  introSeen: 'portfolio:introSeen',
  companion: 'portfolio:companion',
};

export const site = {
  name: { en: 'Abdulrahman Salameh', ar: 'عبدالرحمن سلامة' },
  firstName: { en: 'Abdulrahman', ar: 'عبدالرحمن' },

  // Contact details
  email: 'mobhams938@gmail.com',
  phoneDisplay: '+962 7 8985 0918',
  phoneInternational: '+962789850918', // used for tel: and WhatsApp links
  location: { en: 'Jordan', ar: 'الأردن' },

  // Social profiles
  linkedin: 'https://www.linkedin.com/in/abdelrahman-salameh-48632725b/',
  github: 'https://github.com/Abodsalameh123',

  summary: {
    en: 'A Computer Science student and aspiring Full Stack Developer passionate about building modern, responsive, user-friendly web applications. Interested in frontend and backend development, databases, problem-solving, and continuously improving technical skills.',
   ar: 'طالب علوم حاسوب ومطوّر ويب طموح، شغوف ببناء تطبيقات ويب حديثة ومتجاوبة وسهلة الاستخدام. أهتم بتطوير الواجهات الأمامية والخلفية، وقواعد البيانات، وحل المشكلات، وأعمل باستمرار على تطوير مهاراتي التقنية.',
  },

  // Shows or hides the green "Available for work" indicator in the hero.
  availableForWork: true,

  // Put your PDF here (see README). If the file is missing, the
  // Download CV buttons show a friendly message instead of a broken download.
  cvPath: 'assets/files/Abdulrahman-Salameh-CV.pdf',
  cvDownloadName: 'Abdulrahman-Salameh-CV.pdf',

  /**
   * Contact form (EmailJS). Leave these EMPTY until you create your own
   * EmailJS account (steps are in README.md). While they are empty the form
   * will NOT pretend to send anything: it offers an "open in email app" link.
   *
   * The Public Key is designed to be public. Never put a Private Key here.
   */
  emailjs: {
    serviceId: '',
    templateId: '',
    publicKey: '',
  },
};

export const whatsappUrl = `https://wa.me/${site.phoneInternational.replace(/\D/g, '')}`;
