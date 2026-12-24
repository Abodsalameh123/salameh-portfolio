/**
 * js/data/projects.js
 * ---------------------------------------------------------------
 * ALL of your projects live in this file. To add a new project, copy
 * the example at the bottom, paste it inside the `projects` array, and
 * fill it in. The website renders it automatically (card, filter and
 * details window). You never need to touch the HTML or other JS files.
 *
 * FIELDS
 *   id           unique, lowercase, no spaces            e.g. 'weather-app'
 *   category     'frontend' | 'backend' | 'fullstack'    (used by the filter buttons)
 *   status       'completed' | 'in-development' | 'planned'
 *   title        { en, ar }
 *   summary      { en, ar }  short text for the card
 *   description  { en, ar }  longer text for the details window
 *   features     { en: [...], ar: [...] }  bullet list in the details window
 *   technologies ['HTML', 'CSS', ...]  badges (technology names are not translated)
 *   image        path to the card/preview image (see assets/images/projects/)
 *   screenshots  ['assets/images/projects/my-shot-1.jpg', ...]  (optional, can be [])
 *   videos       ['assets/videos/projects/my-demo.mp4', ...]  (optional, can be [])
 *   github       full repository URL, or '' while you don't have one
 *   demo         full live demo URL, or '' while you don't have one
 *   visible      optional. Set to false to hide a project without deleting it.
 *   accent       optional. A colour like '#2b6bff' used for the glow behind the project in the 3D showcase.
 *
 * IMPORTANT: leave `github` / `demo` as '' until you have real links.
 * Empty links never open a fake page: the GitHub button politely says
 * "link not added yet", and the Live Demo button is simply not shown.
 *
 * The three previews below are clearly labelled PLACEHOLDER illustrations.
 * Replace them with real screenshots when you have them.
 */

export const projects = [
  {
    id: 'doctors-landing-page',
    accent: '#2b6bff',
    category: 'frontend',
    status: 'completed',

    title: {
      en: 'Doctors Landing Page',
      ar: 'صفحة هبوط للأطباء'
    },

    summary: {
      en: 'A responsive landing page for a medical or healthcare-related website.',
      ar: 'صفحة هبوط متجاوبة لموقع طبي أو متعلق بالرعاية الصحية.'
    },

    description: {
      en: 'A responsive landing page designed for a medical or healthcare-related website. It is built with HTML, CSS and JavaScript and adapts its layout to desktop, tablet and mobile screens.',
      ar: 'صفحة هبوط متجاوبة مصمّمة لموقع طبي أو متعلق بالرعاية الصحية. تم بناؤها باستخدام HTML وCSS وJavaScript، ويتكيّف تصميمها مع شاشات الحاسوب واللوحي والهاتف.'
    },

    features: {
      en: [
        'Responsive layout for desktop, tablet and mobile',
        'Clean landing-page structure',
        'Built with HTML, CSS and vanilla JavaScript'
      ],
      ar: [
        'تصميم متجاوب لشاشات الحاسوب واللوحي والهاتف',
        'هيكل صفحة هبوط نظيف',
        'مبنية باستخدام HTML وCSS وJavaScript'
      ]
    },

    technologies: ['HTML', 'CSS', 'JavaScript'],

    image: 'assets/images/projects/project-dc6b2fcd5a82019e.jpg',

    screenshots: [
      'assets/images/projects/doc1.png',
      'assets/images/projects/doc2.png',
      'assets/images/projects/doc3.png'
    ],

    videos: [],

    github: '',
    demo: '',
  },

  {
    id: 'animated-login-register',
    accent: '#2600ff',
    category: 'frontend',
    status: 'completed',

    title: {
      en: 'Animated Login & Register',
      ar: 'واجهة تسجيل دخول وإنشاء حساب متحركة'
    },

    summary: {
      en: 'A modern authentication interface with animated transitions between sign-in and sign-up forms.',
      ar: 'واجهة مصادقة حديثة مع انتقالات متحركة بين نموذجَي تسجيل الدخول وإنشاء الحساب.'
    },

    description: {
      en: 'A modern authentication interface with smooth animated transitions between the sign-in and sign-up forms. It is built with HTML, CSS and JavaScript.',
      ar: 'واجهة مصادقة حديثة مع انتقالات متحركة سلسة بين نموذجَي تسجيل الدخول وإنشاء الحساب. تم بناؤها باستخدام HTML وCSS وJavaScript.'
    },

    features: {
      en: [
        'Animated switch between sign-in and sign-up',
        'Modern, minimal form design',
        'Built with HTML, CSS and vanilla JavaScript'
      ],
      ar: [
        'انتقال متحرك بين تسجيل الدخول وإنشاء الحساب',
        'تصميم نماذج حديث وبسيط',
        'مبنية باستخدام HTML وCSS وJavaScript'
      ]
    },

    technologies: ['HTML', 'CSS', 'JavaScript'],

    image: 'assets/images/projects/project-38880b1cae362812.png',

    screenshots: [],

    videos: [
      'assets/videos/projects/project-49245294dff5f8d6.mp4'
    ],

    github: '',
    demo: '',
  },

  {
    id: 'smart-booking-system',
    accent: '#6a5cff',
    category: 'fullstack',
    status: 'completed',

    title: {
      en: 'Smart Booking System',
      ar: 'نظام الحجز الذكي'
    },

    summary: {
      en: 'An integrated booking platform connecting users, merchants, and administrators to discover and reserve sports and recreational facilities across Jordan.',
      ar: 'منصة حجز متكاملة تربط المستخدمين والتجار والمديرين لاستكشاف وحجز المرافق الرياضية والترفيهية في مختلف مناطق الأردن.'
    },

    description: {
      en: 'A smart booking platform that allows users to discover and reserve swimming pools, sports fields, gyms, and recreational facilities across Jordan through an interactive map. The platform includes separate dashboards for administrators, merchants, and users, with PayPal payment integration for online reservations.',
      ar: 'منصة حجز ذكية تتيح للمستخدمين استكشاف وحجز المسابح والملاعب والصالات الرياضية والمرافق الترفيهية في مختلف مناطق الأردن من خلال خريطة تفاعلية. تتضمن المنصة لوحات تحكم منفصلة للمديرين والتجار والمستخدمين، بالإضافة إلى دمج الدفع الإلكتروني عبر PayPal لإتمام الحجوزات.'
    },

    features: {
      en: [
        'Admin Dashboard and Management',
        'Merchant Dashboard and Facility Management',
        'User Registration and Account Management',
        'Swimming Pools Booking',
        'Sports Fields Booking',
        'Gyms and Sports Facilities Booking',
        'Interactive Map of Jordan',
        'Location-Based Facility Discovery',
        'Online Payments via PayPal',
        'Reservation and Booking Management',
        'Email Notifications',
        'Booking Confirmation Emails',
        'Reservation Updates via Email'
      ],

      ar: [
        'لوحة تحكم المدير وإدارة النظام',
        'لوحة تحكم التجار وإدارة المرافق',
        'تسجيل المستخدمين وإدارة الحسابات',
        'حجز المسابح',
        'حجز الملاعب الرياضية',
        'حجز الصالات والمنشآت الرياضية',
        'خريطة تفاعلية للأردن',
        'استكشاف المرافق حسب الموقع الجغرافي',
        'الدفع الإلكتروني عبر PayPal',
        'إدارة الحجوزات ومتابعتها',
        'إشعارات البريد الإلكتروني',
        'رسائل تأكيد الحجوزات',
        'إرسال تحديثات الحجوزات عبر البريد الإلكتروني'
      ]
    },

    technologies: [
      'PHP',
      'MySQL',
      'JavaScript',
      'HTML',
      'CSS',
      'PayPal API',
      'Email Integration'
    ],

    image: 'assets/images/projects/project-2dab2d68813d00fe.png',

    screenshots: Array.from(
      { length: 37 },
      (_, i) => `assets/images/projects/B${i + 1}.png`
    ),

    videos: [],

    github: '',
    demo: '',
  },

  {
    id: 'vegetable-booking-system',
    accent: '#36a852',
    category: 'fullstack',
    status: 'completed',

    title: {
      en: 'Vegetable Booking System',
      ar: 'نظام حجز الخضراوات'
    },

    summary: {
      en: 'An online vegetable ordering platform that allows customers to explore fresh products, place orders, and manage their purchases.',
      ar: 'منصة إلكترونية لطلب الخضراوات تتيح للعملاء استعراض المنتجات الطازجة وإجراء الطلبات وإدارة مشترياتهم.'
    },

    description: {
      en: 'A web-based vegetable ordering system designed to simplify the process of purchasing fresh vegetables online. Customers can explore different vegetable categories, view product details and prices, add items to their orders, and choose their preferred payment method. The system follows the MVC (Model-View-Controller) architecture and provides RESTful APIs with JSON data exchange to support communication between the backend and frontend, as well as integration with mobile applications. It also includes an admin dashboard for managing users, products, categories, discounts, and customer orders.',

      ar: 'نظام إلكتروني لطلب الخضراوات يهدف إلى تسهيل شراء المنتجات الطازجة عبر الإنترنت. يتيح للعملاء استعراض أصناف الخضراوات والاطلاع على تفاصيل المنتجات والأسعار وإجراء الطلبات واختيار طريقة الدفع. يعتمد النظام على معمارية MVC، ويوفر RESTful APIs مع تبادل البيانات بصيغة JSON لدعم التواصل بين الواجهة الأمامية والخلفية، بالإضافة إلى توفير واجهات API للتكامل مع تطبيقات الهواتف الذكية. كما يتضمن لوحة تحكم إدارية لإدارة المستخدمين والمنتجات والأقسام والعروض والطلبات.'
    },

    features: {
      en: [
        'Admin Dashboard and Management',
        'User Management',
        'Vegetable Categories Management',
        'Product and Inventory Management',
        'Discounted Vegetables Management',
        'New and Seasonal Vegetables Management',
        'Add, Edit, and Delete Products',
        'Product Images and Pricing',
        'Customer Order Management',
        'Customer Information Management',
        'Delivery Location Management',
        'Cash and Visa Payment Options',
        'Order Total Price Calculation',
        'QR Code Generation for Orders',
        'RESTful API Development',
        'JSON Data Exchange',
        'MVC Architecture (Model-View-Controller)',
        'Backend and Frontend API Integration',
        'Mobile Application API Integration'
      ],

      ar: [
        'لوحة تحكم المدير وإدارة النظام',
        'إدارة المستخدمين',
        'إدارة أقسام الخضراوات',
        'إدارة المنتجات والمخزون',
        'إدارة الخضراوات المخفضة',
        'إدارة الخضراوات الجديدة والموسمية',
        'إضافة المنتجات وتعديلها وحذفها',
        'إدارة صور المنتجات وأسعارها',
        'إدارة طلبات العملاء',
        'إدارة بيانات العملاء',
        'إدارة مواقع التوصيل',
        'خيارات الدفع النقدي والفيزا',
        'حساب السعر الإجمالي للطلبات',
        'إنشاء رموز QR للطلبات',
        'تطوير RESTful APIs',
        'تبادل البيانات باستخدام JSON',
        'استخدام معمارية MVC',
        'ربط الواجهة الأمامية والخلفية عبر API',
        'توفير API للتكامل مع تطبيقات الهواتف الذكية'
      ]
    },

    technologies: [
      'PHP',
      'MySQL',
      'JavaScript',
      'HTML5',
      'CSS3',
      'RESTful API',
      'JSON',
      'MVC Architecture',
      'Mobile App API Integration'
    ],

    image: 'assets/images/projects/F.png',

    screenshots: ["assets/images/projects/F1.png","assets/images/projects/F2.png"],

    videos: [],

    github: '',
    demo: '',
  },
  {
  id: 'restaurant-website-cms',
  accent: '#e89b45',
  category: 'fullstack',
  status: 'completed',

  title: {
    en: 'Restaurant Website CMS',
    ar: 'نظام إدارة موقع مطعم'
  },

  summary: {
    en: 'A dynamic restaurant website with an admin dashboard for managing menu items, specials, website content, and customer messages.',
    ar: 'موقع مطعم ديناميكي مع لوحة تحكم لإدارة قائمة الطعام والعروض ومحتوى الموقع ورسائل العملاء.'
  },

  description: {
    en: 'A dynamic and responsive restaurant website developed with an integrated Admin Dashboard. The system allows administrators to manage website sections, update the homepage slider, control special offers, manage restaurant menu categories and recipes, and handle customer contact messages. The website includes a homepage with Specials, About Us, Menu, and Contact sections, with all content managed dynamically through the admin panel.',

    ar: 'موقع إلكتروني ديناميكي ومتجاوب للمطاعم، يتضمن لوحة تحكم إدارية متكاملة. يتيح النظام للمدير إدارة أقسام الموقع وتحديث الصور المتحركة والتحكم بالعروض الخاصة وإدارة أقسام قائمة الطعام والأطباق واستقبال رسائل العملاء. يتكون الموقع من الصفحة الرئيسية وقسم العروض ومن نحن وقائمة الطعام والتواصل، مع إمكانية إدارة المحتوى بالكامل من لوحة التحكم.'
  },

  features: {
    en: [
      'Admin Dashboard',
      'Dynamic Website Content Management',
      'Automatic Image Slider',
      'Homepage Management',
      'Special Offers Management',
      'About Us Section Management',
      'Restaurant Menu Management',
      'Menu Categories Management',
      'Food Items and Recipes Management',
      'Food Pricing Management',
      'Contact Information Management',
      'Customer Contact Form',
      'Customer Messages Management',
      'Dynamic Navigation Menu',
      'Social Media Links Management',
      'Responsive Website Design'
    ],

    ar: [
      'لوحة تحكم إدارية',
      'إدارة محتوى الموقع ديناميكياً',
      'عارض صور تلقائي',
      'إدارة الصفحة الرئيسية',
      'إدارة العروض الخاصة',
      'إدارة قسم من نحن',
      'إدارة قائمة الطعام',
      'إدارة أقسام قائمة الطعام',
      'إدارة الأطباق والوصفات',
      'إدارة أسعار الطعام',
      'إدارة معلومات التواصل',
      'نموذج تواصل العملاء',
      'إدارة رسائل العملاء',
      'إدارة قائمة التنقل',
      'إدارة روابط التواصل الاجتماعي',
      'تصميم متجاوب'
    ]
  },

  technologies: [
    'PHP',
    'MySQL',
    'JavaScript',
    'HTML5',
    'CSS3'
  ],

  image: 'assets/images/projects/r.png',

  screenshots: [
  ],

  videos: ["assets/videos/projects/R.mp4"],

  github: 'https://github.com/Abodsalameh123/restaurant-website-cms',
  demo: ''
  },
{
  id: 'restaurant-portal',
  accent: '#e89b45',
  category: 'fullstack',
  status: 'completed',

  title: {
    en: 'Restaurant Portal',
    ar: 'بوابة المطعم الإلكترونية'
  },

  summary: {
    en: 'A dynamic restaurant platform featuring online table reservations, user authentication, shopping cart, and a comprehensive admin dashboard.',
    ar: 'منصة مطعم ديناميكية تشمل حجز الطاولات إلكترونياً وتسجيل المستخدمين وسلة التسوق ولوحة تحكم إدارية متكاملة.'
  },

  description: {
    en: 'A dynamic and responsive restaurant website with an integrated Admin Dashboard. The platform allows administrators to manage website content, homepage sliders, special offers, restaurant menus, customer reviews, table reservations, users, and orders. Customers can create accounts, browse food items, add recipes to their shopping cart, place orders, and book tables online.',

    ar: 'موقع مطعم ديناميكي ومتجاوب مع لوحة تحكم إدارية متكاملة. تتيح المنصة إدارة محتوى الموقع والصور المتحركة والعروض الخاصة وقوائم الطعام وتقييمات العملاء وحجوزات الطاولات والمستخدمين والطلبات. كما يمكن للعملاء إنشاء حسابات وتصفح الأطباق وإضافتها إلى سلة التسوق وإتمام الطلبات وحجز الطاولات إلكترونياً.'
  },

  features: {
    en: [
      'Admin Dashboard',
      'Dynamic Website Content Management',
      'Homepage Image Slider',
      'Special Offers Management',
      'Restaurant Menu Management',
      'Food Items and Pricing Management',
      'Online Table Booking',
      'User Registration and Login',
      'Customer Profile Management',
      'Shopping Cart',
      'Online Food Ordering',
      'Order Management',
      'Booked Tables Management',
      'Customer Reviews Management',
      'Restaurant Location Map',
      'Responsive Website Design'
    ],

    ar: [
      'لوحة تحكم إدارية',
      'إدارة محتوى الموقع ديناميكياً',
      'عارض صور متحرك',
      'إدارة العروض الخاصة',
      'إدارة قائمة الطعام',
      'إدارة الأطباق والأسعار',
      'حجز الطاولات إلكترونياً',
      'تسجيل المستخدمين وتسجيل الدخول',
      'إدارة الملف الشخصي',
      'سلة التسوق',
      'الطلب الإلكتروني',
      'إدارة الطلبات',
      'إدارة حجوزات الطاولات',
      'إدارة تقييمات العملاء',
      'خريطة موقع المطعم',
      'تصميم متجاوب'
    ]
  },

  technologies: [
    'PHP',
    'MySQL',
    'JavaScript',
    'HTML5',
    'CSS3',
    'MVC PHP',
    'OOP',
  ],

  image: 'assets/images/projects/rb.webp',

  screenshots: ["assets/images/projects/rb1.png","assets/images/projects/rb2.png","assets/images/projects/rb3.png","assets/images/projects/rb4.png"],

  videos: [],

  github: 'https://github.com/Abodsalameh123/restaurant-portal',

  demo: ''
},
];


  /* ------------------------------------------------------------------
   * EXAMPLE: HOW TO ADD A NEW PROJECT
   * 1. Copy everything from the opening `{` to the closing `},` below.
   * 2. Paste it above this comment (inside the array) and remove the
   *    comment markers around your copy.
   * 3. Change the values, save, refresh the browser. Done.
   *
   *  {
   *    id: 'my-new-project',
   *    category: 'fullstack',            // 'frontend' | 'backend' | 'fullstack'
   *    status: 'completed',              // 'completed' | 'in-development' | 'planned'
   *    title: { en: 'My New Project', ar: 'مشروعي الجديد' },
   *    summary: { en: 'One short sentence.', ar: 'جملة قصيرة.' },
   *    description: { en: 'A longer description.', ar: 'وصف أطول.' },
   *    features: {
   *      en: ['Feature one', 'Feature two'],
   *      ar: ['الميزة الأولى', 'الميزة الثانية'],
   *    },
   *    technologies: ['Node.js', 'MongoDB'],
   *    image: 'assets/images/projects/my-new-project.jpg',
   *    screenshots: ['assets/images/projects/my-new-project-1.jpg'],
   *    videos: ['assets/videos/projects/my-new-project-demo.mp4'],
   *    github: 'https://github.com/Abodsalameh123/my-new-project',
   *    demo: 'https://abodsalameh123.github.io/my-new-project/',
   *  },
   * ------------------------------------------------------------------ */

