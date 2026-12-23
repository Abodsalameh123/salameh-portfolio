/**
 * js/data/experience.js
 * ---------------------------------------------------------------
 * The Experience section. You have not provided formal employment, so
 * nothing is invented here. Use this list for internships, freelance
 * work, volunteering, hackathons or personal development activities.
 *
 * - An entry with no `title` is skipped automatically.
 * - Empty fields (period, organization, highlights...) are not shown.
 * - If the list ends up with NO valid entries, the whole Experience
 *   section and its menu link are hidden automatically.
 *
 * Entry format:
 *   {
 *     title:        { en: '...', ar: '...' },
 *     organization: { en: '...', ar: '...' },   // optional
 *     period:       'Jan 2026 - Present',       // optional (text or { en, ar })
 *     description:  { en: '...', ar: '...' },   // optional
 *     highlights:   { en: ['...'], ar: ['...'] }, // optional bullet points
 *     tags:         ['PHP', 'MySQL'],           // optional small badges
 *   },
 */
export const experience = [
  // These entries only describe the personal projects already listed in your
  // portfolio (nothing is invented). Add `period` dates when you want, or
  // replace them with internships / freelance work.
  {
  title: {
    en: 'Computer Science',
    ar: 'علم الحاسوب'
  },
  organization: {
    en: 'Al al-Bayt University',
    ar: 'جامعة آل البيت'
  },
  period: {
    en: '2022 - 2026',
    ar: '2022 - 2026'
  },
  description: {
    en: 'Studied Computer Science with a focus on programming, software development, and problem-solving.',
    ar: 'دراسة علم الحاسوب مع التركيز على البرمجة وتطوير البرمجيات وحل المشكلات.'
  },
  highlights: {
    en: [
      'Led a team during the graduation project, coordinating tasks and supporting team collaboration.',
      'Used Git and GitHub for version control and collaborative development.',
      'Communicated with team members, solved technical issues, and coordinated project tasks.'
    ],
    ar: [
      'قيادة فريق خلال مشروع التخرج وتنسيق المهام وتعزيز التعاون بين أعضاء الفريق.',
      'استخدام Git وGitHub للتحكم بالإصدارات والتطوير الجماعي.',
      'التواصل مع أعضاء الفريق وحل المشكلات التقنية وتنسيق مهام المشروع.'
    ]
  },
  tags: ['Computer Science', 'Team Leadership', 'Git', 'GitHub', 'Problem Solving']
},
  {
  title: {
    en: 'Full Stack Web Developer Trainee',
    ar: 'متدرب تطوير ويب متكامل'
  },
  organization: {
    en: 'Clever Mind',
    ar: 'كليفر مايند'
  },
  period: {
  en: '2026 - 2027',
  ar: '2026 - 2027'
},
  description: {
    en: 'Completed one year of practical training in full-stack web development, contributing to more than 10 real-world web application projects.',
    ar: 'أكملت سنة من التدريب العملي في تطوير تطبيقات الويب المتكاملة، وساهمت في تنفيذ أكثر من 10 مشاريع وتطبيقات ويب.'
  },
  highlights: {
    en: [
      'Developed and maintained dynamic full-stack web applications with responsive interfaces and server-side functionality.',
      'Contributed to 10+ projects, including business management systems, content platforms, and administrative dashboards connected to mobile applications.',
      'Designed and managed relational MySQL databases for structured data storage and application workflows.',
      'Integrated REST APIs and handled JSON data exchange between frontend, backend, and mobile application services.',
      'Analyzed Product Requirements Documents (PRDs) and translated functional specifications into working features.',
      'Reviewed and modified Product Design Documents (PDDs) to align implementation with project updates.',
      'Analyzed bug reports, identified root causes, implemented fixes, and maintained existing applications.'
    ],
    ar: [
      'تطوير وصيانة تطبيقات ويب متكاملة وديناميكية، مع بناء واجهات متجاوبة ووظائف برمجية من جهة الخادم.',
      'المساهمة في أكثر من 10 مشاريع، شملت أنظمة إدارة الأعمال ومنصات المحتوى ولوحات التحكم الإدارية المرتبطة بتطبيقات الهاتف.',
      'تصميم وإدارة قواعد بيانات MySQL العلائقية لتنظيم البيانات ودعم وظائف التطبيقات.',
      'دمج REST APIs والتعامل مع تبادل بيانات JSON بين الواجهات الأمامية والخلفية وخدمات تطبيقات الهاتف.',
      'تحليل وثائق متطلبات المنتج (PRDs) وتحويل المتطلبات الوظيفية إلى ميزات برمجية قابلة للتنفيذ.',
      'مراجعة وتعديل وثائق تصميم المنتج (PDDs) لمواكبة تحديثات المشاريع.',
      'تحليل تقارير الأخطاء وتحديد أسبابها ومعالجتها وصيانة التطبيقات الموجودة.'
    ]
  },
  tags: [
    'HTML',
    'CSS',
    'JavaScript',
    'PHP',
    'MySQL',
    'REST APIs',
    'JSON',
    'Full Stack Development'
  ]
},
];
