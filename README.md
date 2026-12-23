# Abdulrahman Salameh | Portfolio

A personal portfolio built with plain **HTML, CSS and JavaScript** (no React or any framework) and **Three.js** for the 3D robot.

---

## 1. Run it on your computer

The site uses JavaScript modules, so it **must be opened through a local server** (double-clicking `index.html` will not work).

**Option A: VS Code (easiest).** Install the "Live Server" extension, right-click `index.html`, choose **Open with Live Server**.

**Option B: Python.** Open a terminal inside the `portfolio` folder and run:

```
python -m http.server 8000
```

Then open <http://localhost:8000>. (You also need an internet connection: Three.js and the fonts load from a CDN.)

---

## 2. Project structure (simple explanation)

```
portfolio/
├── index.html          The main page (all sections)
├── 404.html            The "page not found" page
├── assets/
│   ├── images/profile.jpg        YOUR PHOTO (replace to change it)
│   ├── images/projects/          Project preview images
│   ├── images/robot/             Fallback robot drawing (used if WebGL fails)
│   ├── files/                    Put your CV here
│   └── icons/favicon.svg         Browser tab icon
├── css/
│   ├── themes.css      Colours, fonts, light/dark theme  (change the look HERE)
│   ├── style.css       Styles of every section
│   ├── responsive.css  Tablet / desktop adjustments
│   └── animations.css  Animations + reduced-motion rules
└── js/
    ├── data/           >>> THE FILES YOU EDIT <<<
    │   ├── site.js           Name, email, phone, links, CV path, EmailJS keys
    │   ├── projects.js       All projects
    │   ├── skills.js         Skills
    │   ├── experience.js     Experience timeline
    │   ├── education.js      Education
    │   ├── certificates.js   Certificates
    │   └── translations.js   All English + Arabic interface text
    ├── main.js         Starts everything
    ├── language.js     EN/AR + RTL
    ├── theme.js        Light/dark
    ├── navigation.js   Navbar, mobile menu, active link
    ├── animations.js   Scroll reveal, tilt, progress bar, cursor
    ├── sections.js     Renders skills/experience/education/certificates
    ├── projects.js     Renders projects, filters, details window
    ├── terminal.js     The simulated terminal
    ├── contact.js      Contact form + copy buttons
    ├── cv.js           Download CV buttons
    ├── intro.js        Welcome screen
    ├── robot.js        The Three.js robot
    ├── notfound.js     Script for 404.html
    ├── icons.js        Inline SVG icons
    └── utils.js        Small shared helpers
```

Rule of thumb: **you almost never edit HTML or CSS to change content. You edit files in `js/data/`.**

---

## 3. Replace your photo

Replace `assets/images/profile.jpg` with your new photo, keeping the same file name. Best: portrait, 4:5 ratio (for example 800 x 1000 px), under 150 KB.

## 4. Add a new project

Open `js/data/projects.js`, copy the example at the bottom of the file, paste it into the `projects` array and fill it in. Save and refresh: the card, the filter count and the details window appear automatically.

- Put the preview image in `assets/images/projects/` and set `image`.
- Leave `github` / `demo` as `''` until you have real links. Empty links never open a fake page: the GitHub button explains the link isn't added yet, and the Live Demo button is hidden.
- Category must be `'frontend'`, `'backend'` or `'fullstack'`.
- To hide a project without deleting it, add `visible: false`.

The three current preview images are labelled placeholders. Replace them with real screenshots.

## 5. Add certificates

Open `js/data/certificates.js` and add an object (the format is in the comment at the top of that file). While the list is empty, the Certificates section and its menu link are hidden automatically. Put certificate images in a new folder such as `assets/images/certificates/`.

## 6. Add your CV

Place your PDF at exactly:

```
assets/files/Abdulrahman-Salameh-CV.pdf
```

Until the file exists, the Download CV buttons look faded and show a message instead of a broken download.

## 7. Edit skills, experience, education

Edit `js/data/skills.js`, `experience.js` and `education.js`. Notes:

- Node.js and MongoDB are marked as **Learning**. Remove `level: 'learning'` if you already use them, or delete the line to remove the skill.
- Experience contains one entry describing your personal projects. Edit or delete it. If the list is empty, the section is hidden.
- Education: the degree ("Bachelor's Degree") is an assumption. Fix it if needed, and fill in `period` when you want to show your study dates.

---

## 8. Connect the contact form (EmailJS, free)

The form **will not pretend to send anything** until you connect it. Before that, it tells the visitor nothing was sent and offers an "open in my email app" link.

1. Create a free account at <https://www.emailjs.com>.
2. **Email Services** > Add a service (for example Gmail). Copy the **Service ID**.
3. **Email Templates** > Create a template. In its content use these variables:
   - Subject: `{{subject}}`
   - Body: `From: {{from_name}} ({{reply_to}})` and `{{message}}`
   - Set "Reply To" to `{{reply_to}}` and "To email" to your address.
   Copy the **Template ID**.
4. **Account** > General: copy your **Public Key**.
5. Open `js/data/site.js` and fill in:

```js
emailjs: {
  serviceId: 'service_xxxxxxx',
  templateId: 'template_xxxxxxx',
  publicKey: 'xxxxxxxxxxxxxxxx',
},
```

6. In the EmailJS dashboard, restrict the allowed domains to your website to limit abuse.

The Public Key is meant to be public. **Never put a Private Key in this project.** Test by sending yourself a message after deploying.

---

## 9. Deploy to GitHub Pages (free)

1. Create a new repository on GitHub, for example `portfolio` (public).
2. Upload **the contents** of the `portfolio` folder (so `index.html` is at the top level of the repository). Using GitHub Desktop or `git`:

```
git init
git add .
git commit -m "Add portfolio"
git branch -M main
git remote add origin https://github.com/Abodsalameh123/portfolio.git
git push -u origin main
```

3. On GitHub: **Settings > Pages**. Under "Build and deployment" choose **Deploy from a branch**, branch `main`, folder `/ (root)`, Save.
4. After a minute your site is live at `https://abodsalameh123.github.io/portfolio/`.
5. In `index.html`, replace the two `YOUR-USERNAME.github.io/portfolio` addresses in the `og:image` and `og:url` meta tags with your real address (this makes link previews work when you share the site).

Tip: a repository named exactly `abodsalameh123.github.io` is served at `https://abodsalameh123.github.io/` with no sub-folder.

---

## 10. Other things you can customise

- **Colours:** `css/themes.css` (`--accent` is the electric blue).
- **Text in English or Arabic:** `js/data/translations.js`.
- **Available for work badge:** `availableForWork` in `js/data/site.js`.
- **Intro:** shown once per visitor (saved in localStorage). The footer link "Replay intro" shows it again. Visitors who prefer reduced motion never see it.

## 11. Accessibility and performance notes

- Keyboard navigation, skip link, visible focus, ARIA labels, and `prefers-reduced-motion` support.
- The robot pauses when the tab is hidden or scrolled out of view, uses a lighter version at 30 fps on phones, and shows a static illustration if WebGL is unavailable.
- Images are lazy loaded and the 3D code is loaded only when needed.

## 12. Scroll animations (what they are and how to tone them down)

- **Headlines** rise word by word; the **hero** animates in after the intro; hero layers move at different speeds (parallax); sections slide in from alternating sides; skill chips pop in one by one; the experience timeline line draws itself.
- **Technology strip** under the hero (js/animations.js `initMarquee`): speeds up and reverses with your scroll.
- **Projects**: scrolling moves through the projects in 3D (js/projects.js, "3D scroll showcase"). The dots at the top jump to a project. With "reduce motion" on, or with only one project, a normal card grid is shown instead.
- **Robot guide** (js/companion.js): a small robot follows you down the page, glides to the other side at each section, leans with your scroll speed and shows a short message (edit them in `js/data/translations.js` under `robot.say`). Visitors can hide it with the footer link; it is remembered in localStorage. It is never shown with "reduce motion".
- To remove the robot guide completely, delete the `initCompanion()` line (and its import) in `js/main.js`.

## 13. Troubleshooting

| Problem | Fix |
| --- | --- |
| Blank page, errors about modules | Open the site through a local server (section 1) |
| Robot is a flat drawing | WebGL or the Three.js CDN is blocked or offline. Normal fallback |
| Download CV shows a message | Add your PDF (section 6) |
| Intro does not show again | Click "Replay intro" in the footer, or clear the site's localStorage |

---

## 14. Cinematic layer (loader, smooth scroll, 3D background, cursor)

Added on top of the base site. Nothing from the original content was removed.

**Files**
- `assets/vendor/` – local copies of GSAP, ScrollTrigger and Lenis (no CDN needed for these). Three.js still loads from the CDN in the import map in `index.html`.
- `css/cinema.css` – all cinematic styles (loaded last).
- `js/cinema.js` (typed role, glitch, section transitions, horizontal skills), `js/scroll.js` (smooth scroll), `js/background.js` (fixed 3D background), `js/cursor.js` (custom cursor, magnetic buttons), `js/split.js` (text splitting), `js/intro.js` (loader with 0–100% counter).

**Tone it down or turn it off**
- Remove the 3D background: delete the `background.js` import/start lines in `js/main.js`.
- Remove smooth scroll: delete the `initSmoothScroll()` call in `js/main.js`.
- Remove the custom cursor: delete the `initCursorFx()` call.
- Remove everything cinematic: delete the `css/cinema.css` link in `index.html` and the `initCinema()` call.
- Users with "reduce motion" enabled automatically get a calm version.

**Per-project accent colour:** add `accent: '#hex'` to a project in `js/data/projects.js`.

**Text:** hero roles (`hero.roles`), cursor labels (`cursor.*`) and robot messages (`robot.say.*`) are in `js/data/translations.js`.

**Notes:** the stats counters use real counts (projects, technologies, skill areas). Skills deliberately have no percentages.

---

## 15. Experience timeline (GSAP) and language notes

- **Edit entries** in `js/data/experience.js` (title, organization, period, description, highlights, optional `tags`). Entries without a title are skipped; if the list is empty the whole section and its menu link hide.
- **Animations:** `js/experience.js` (GSAP ScrollTrigger) and `css/experience.css`. Cards alternate sides (mirrored in Arabic), the spine draws while you scroll, the card near the middle becomes active, and on desktop the cards tilt toward the mouse.
- **Reduced motion:** everything is shown without movement.
- **Intro/loading screen:** shown once per browser session (every new visit). Add `?intro=1` to the address to force it.
- **Language:** the kinetic text bands and the "Active" skill label now come from `js/data/translations.js` (`bands.one`, `bands.two`, `skills.active`).

---

## 16. Admin panel (PHP + MySQL)

Open `yoursite/admin/` to manage **projects, skills, experience & activities** and read the **contact messages** (Arabic or English interface, glass design).

**Needs:** PHP 8+ with MySQL/MariaDB (XAMPP on your computer, or any normal PHP hosting). GitHub Pages and other static hosts cannot run PHP: there the website simply keeps using `js/data/*.js`.

**Setup (once)**
1. Put the whole folder in `htdocs` (XAMPP) and start Apache + MySQL.
2. In phpMyAdmin create an empty database called `portfolio`.
3. Copy `api/config.sample.php` to `api/config.php`, fill in the database details and **choose your own `install_key`**.
4. Open `http://localhost/<folder>/api/install.php`, type the install key, then choose your admin username and a password (10+ characters). It creates the tables and copies your current content into the database.
5. Open `http://localhost/<folder>/admin/` and sign in. You can delete `api/install.php` afterwards.

**How it connects:** `js/remote.js` asks `api/content.php` for the content before the page draws. If the database is not reachable, the site silently falls back to `js/data/*.js`. The contact form saves messages in the database (it only says "sent" after the server confirmed).

**Security notes:** passwords are stored hashed, sign-in is blocked for 15 minutes after 5 wrong attempts, every change needs a CSRF token, all SQL uses prepared statements, links are limited to http(s) or `assets/` paths, and `api/config.php` is never published (it is in `.gitignore`; the included `.htaccess` also blocks it on Apache). Use HTTPS when you deploy. Personal details (name, email, links) and the text of the other sections still live in `js/data/site.js` and `translations.js`.
