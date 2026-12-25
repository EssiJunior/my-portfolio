# CLAUDE.md

Personal portfolio of Essi Junior (NDANG ESSI Pierre Junior), live at <https://www.essijunior.com> (the bare domain redirects there).
A client-side React SPA: no backend, no tests, no TypeScript. Content is hard-coded in JS data files and two translation JSONs.

## Commands

```sh
npm install --legacy-peer-deps   # the flag is required; peer deps conflict without it
npm run dev                      # http://localhost:5173
npm run build                    # outputs to dist/ (takes ~2 min, ~12.8k modules)
npm run preview
npm run lint                     # currently FAILS: see "Known issues"
```

Pushing to `main` deploys to production. `.github/workflows/deploy.yml` runs `npm install --legacy-peer-deps && npm run build` on Node 20, then FTPs `dist/` to cPanel. There is no PR or preview step, and lint is not run in CI.

**Production is actually served by Vercel** (response header `Server: Vercel`). `essijunior.com` 308-redirects to `www.essijunior.com`, so `www` is the canonical host. Vercel presumably builds from the GitHub repo on its own; the cPanel FTP job still runs, but it's unclear whether anything serves that copy. SPA fallback lives in two places, one per host: `vercel.json` (rewrite to `/index.html`) and `public/.htaccess` (Apache). Without them, every route except `/` returns a hard 404 on direct load.

There is no test suite. `/test` and `compress.js` (an imagemin to WebP script) are local-only and gitignored. To check a change, run `npm run build` and look at it in `npm run dev`, in both themes and both languages.

## Stack

- React 18 + Vite 5, JSX only. Import alias: `@` = `src/`, used in most imports; some files still use relative paths.
- Routing: `react-router-dom` v6 `BrowserRouter`. Every page is `lazy()`-loaded.
- Styling is a mix of four systems, often in the same element:
  1. Tailwind 3 utility classes (the main one).
  2. Plain CSS files next to components, written with native CSS nesting (`.hero { .brand { … } }`) and minified by lightningcss.
  3. Theme objects from `styled-components`' `ThemeProvider`, read with `useTheme()`. styled-components is used **only** for theming; there are no `styled.div` components.
  4. MUI components (Breadcrumbs, Alert, Tooltip, icons, `useMediaQuery`).
- Animation: framer-motion (variants in `src/utils/motion.js` and `src/utils/animation-framer.jsx`), Lenis smooth scroll driven by framer's `frame` loop in `App.jsx`, Lottie, react-just-parallax.
- 3D: three / @react-three/fiber / drei. `EarthCanvas` loads `public/planet/scene.gltf`; `StarsCanvas` uses `maath` (a transitive dependency, not in package.json).
- i18n: i18next with `en` and `fr`. Default `en`. `keySeparator: false`, so `"exp.it_instructor.point1"` is one flat key, not a nested path.
- Contact form: EmailJS (`@emailjs/browser`) using `VITE_SERVICE_ID`, `VITE_TEMPLATE_ID`, `VITE_PUBLIC_KEY` from a local `.env` (gitignored, not in the repo).
- Resume: `@react-pdf-viewer/core` renders `public/resume.pdf` inside `components/ResumeViewer` (our own title bar and zoom; a tiny in-house plugin gets the viewer's `zoom()`; the viewer gets `theme={theme.tag}`). `@react-pdf-viewer/default-layout` and `/theme` are still in package.json but no longer imported. Its worker loads from unpkg pinned to `pdfjs-dist@3.11.174` in `App.jsx`, which matches the installed version. Keep the two in step if pdfjs-dist is ever upgraded.
- Icons: `react-icons` (Si*/Fa*/…), `@mui/icons-material`, and Lordicon web components (`<lord-icon>`, loaded by a CDN script in `index.html`).

## Architecture

```
main.jsx            HelmetProvider, global CSS imports (pdf viewer core, vertical timeline, index.css)
App.jsx             theme state (dark by default), ThemeProvider, BrowserRouter, Lenis, pdf Worker
containers/AnimatedRoutes.jsx   route table, AnimatePresence + Suspense(PageLoader)
App.jsx also renders components/Cursor (custom cursor, portal to <body>, fine pointers only)
layouts/Layout.jsx  ScrollToTop, ScrollProgress, Navbar, <Outlet/>, Footer
pages/              one file per route, thin; composes containers
containers/         home-page sections (Hero, About, Experience, Skills, Education, Projects, ContactBloc)
components/         reusable pieces (cards, headings, overlays, Button, SEO, canvas/…)
hoc/SectionWrapper  wraps a component in a motion.section with stagger + anchor span (used by Contact only)
utils/index.jsx     ALL portfolio content: projects, realisations, tests, experiences, toolsLibrary, navlinks
utils/utilities.jsx social links, footer/hero `tech` list, home marquee `skills`
utils/theme.js      lightTheme / darkTheme objects
utils/prop-types.js shared PropTypes shapes
styles/styles.js    shared Tailwind class strings: styles.padding, sectionHeadText, sectionSubText
```

### Routes

| Path | Page | Notes |
|---|---|---|
| `/` | `pages/Home.jsx` | Hero → About → Experience → Skills → Education → Projects (first 5) → ContactBloc |
| `/about` | `pages/About.jsx` | `AboutObjectSnippet` (code-styled bio), `ImageAlbum` (scroll-driven horizontal gallery), `Faq` (accordion of `<details>`; questions are `faq_qN`/`faq_aN` keys listed in `components/Faq/faqs.js`, which also builds the page's `FAQPage` JSON-LD; answers can link with `<contact>`, `<projects>`, `<resume>`, `<experience>`, `<mail>` tags), CTA buttons |
| `/experience` | `pages/Experience.jsx` | `experiences(t)` on a `VerticalTimeline` |
| `/projects` | `pages/Projects.jsx` | Three pinned horizontal tracks (`projects`, `realisations`, `tests`) with chapter sheets between them; see `components/ProjectTrack`. No breadcrumb on this page. |
| `/resume` | `pages/Resume.jsx` | Rail (download, open in a tab, last-updated date, links to the matching site pages) + `ResumeViewer`, a code-card-style document window. On phones the rail's links move below the document. |
| `/contact` | `pages/Contact.jsx` | `ContactBloc` in its "page" variant |
| `/notfound`, `*` | `pages/NotFound.jsx` | Outside `Layout` (no navbar/footer), so it imports `@/i18n` itself. Text is in the `ph_404*` keys. |

To add a route, change four places: `AnimatedRoutes.jsx` (lazy import + `<Route>` under the Layout route), `navlinks(t)` in `utils/index.jsx` (the header menu and the footer read it; the menu prepends Home, and `CURSOR_ICONS` in `Navbar.jsx` maps each path to a cursor icon), translation keys in **both** JSON files (the menu label and a `ph_<page>` headline), and `public/sitemap.xml`. Give the page a `<SEO … link={`${baseURL}/path`} breadcrumb="Name" />` like the other pages. (The visible breadcrumb component was removed; `breadcrumb` on `<SEO>` still emits the JSON-LD.) Also add the page to the "Pages" list in `public/llms.txt`.

### Page pattern

Pages and containers follow the same shape. Copy it:

```jsx
const X = memo(function X() {
  const theme = useTheme();          // from 'styled-components'
  const { t } = useTranslation();
  return (
    <main style={{ backgroundColor: theme.colors.bg, color: theme.colors.text }}>
      <SEO title="X – Essi Junior, Full-Stack Developer" description="…" name="Essi Junior"
           type="website" link={`${baseURL}/x`} breadcrumb="X" />
      <PageHeadline number={pageNumber('/x')} label={t('x')} text={t('ph_x')} align="end" />
      …
    </main>
  );
});
X.propTypes = themeProps;            // the codebase attaches themeProps broadly, even where it doesn't fit
export default X;
```

Imports are grouped under comment headers (`// REACT COMPONENTS`, `// CUSTOMIZED COMPONENTS`, `// UTILS`, `// ASSETS`, `// STYLES`). Keep that style.

## Content: the most common change

Almost all recent commits are "add a project" or "update the resume". Here is how to do each.

### Add or edit a project

1. Add the screenshot as `.webp` in `src/assets/projects/`, then import and export it in `src/assets/projects/index.js`. Use a plain capture of the live site, not a device mockup: a 1440×900 viewport, top of the page, cookie banners and pop-ups closed, resized to 1200×750, WebP quality 80 (about 30–60 KB). The card shows it in a small browser window below the text (dots plus the site's domain, taken from `demo`): toned to Essi blue at rest, in colour and scrolling slowly from the top of the capture to its bottom when the card is hovered or focused.
2. Import it at the top of `src/utils/index.jsx` and add an entry to the right array:
   - `projects`: current or in-progress work. Shown on `/projects`, and **the first 5 appear on the home page** as sticky code-style cards.
   - `realisations`: client and public sites (string ids).
   - `tests`: community work, recruitment tests, tutorials (string ids).
3. Entry shape:
   ```js
   {
     id: 1,                       // see the sticky-card note below
     name: "…",
     description: "…",            // English only: project text is NOT translated
     tools: [toolsLibrary.next, toolsLibrary.tailwind, …],
     role: "Fullstack Developer",
     code: "",                    // "" hides the Code link
     demo: "https://…",           // "" hides the Demo link
     image: importedImage,        // "" shows no image
     inProgress: true,            // optional: shows the "In progress" badge
     mockup: true,                // optional: the image is an old transparent laptop mockup; shown whole on a blue glow, above the title band
     preferImage: true,           // optional: same display as `mockup`, for a site whose live version is no longer the one built (keep the original image)
   }
   ```
4. Need a tool that isn't listed? Add it to `toolsLibrary` in `utils/index.jsx` as `{ icon: <SiX size={30}/>, label: "X" }`. Use `icon: null` when there's no icon; `ProjectTile` then renders the label as a text pill.

**Sticky-card ids:** home-page cards get `id="sticky-card-${project.id}"`, and `index.css` defines `--index` only for `#sticky-card-1` … `#sticky-card-5`. The first five `projects` entries must therefore have ids 1–5. Inserting a project at the top means renumbering the rest, which earlier commits did.

### Update the resume

Replace `public/resume.pdf` and keep the same filename. Then set `RESUME_UPDATED` at the top of `pages/Resume.jsx` to the new date (the page shows it as "Updated April 2026"), and bump `/resume` in `public/sitemap.xml`.

### Experience, education, skills, bio

- Experience: `experiences(t)` (the `/experience` timeline, with bullet points) and `experiences_tech(t)` (the home GlowCards) in `utils/index.jsx`. The two are separate lists that overlap; update both. Bullet text lives in the translation files under `exp.<role>.pointN`.
- Education: a local array inside `containers/Education.jsx`.
- Home skills marquee: `skills` in `utils/utilities.jsx`, shown by `containers/Skills.jsx` as one-colour wordmarks (icon and name at half opacity, full on hover) drifting slowly, after the client-logo strip on ouiwill.com/about. It's an in-house `DragMarquee` (framer-motion `useAnimationFrame`, two copies looping over one copy's width): `DRIFT` -40 px/s, eases to a stop under a mouse, can be dragged or flung by mouse or touch (`touch-pan-y` keeps vertical page scrolling), and after a fling settles back to the drift (`SETTLE`). It carries `data-cursor-drag="on"`. `react-fast-marquee` is no longer used (still in package.json). Screen readers get an `sr-only` list; under reduced motion it's a static, centred, wrapping row. Tech icons: `tech` (no longer shown in the hero or the footer). Social links: `social` (the footer's bracketed links use their `name`).
- The About page code snippet has its own hard-coded `skills` and `languages` arrays in `components/AboutObjectSnippet.jsx`, plus `role: 'Software Engineer'` and `nextRole: 'AI Engineer' // in progress`.
- Wording: Essi is a "software engineer", never "software developer", and on the road to becoming an AI engineer (shown as in progress, not claimed). That shows in the hero (the road, `hr_road_*`, and `hr_note`), the About bio (`detail`, `a1`), `faq_a1`, the code snippet, the `index.html` JSON-LD description and `llms.txt`. Keep them in step when it changes.
- The hero's career span runs from 2021 (`START_YEAR` in `Hero.jsx`) to the current year. `yearsOfExp` (from 2021-08-01) is still exported but no longer shown.
- Contact email and phone are hard-coded in `layouts/Footer.jsx` and `pages/About.jsx`.

### Translations

`src/components/Language/translations/{en,fr}.json`, flat keys, currently 210 each and in sync. Keys starting with `///` are section comments. Keys are short and cryptic (`p1`, `e2`, `sk`, `a3`…): grep for the key before reusing or renaming one. Every user-facing string in components should go through `t()`, and every new key goes into both files.

`src/i18n.jsx` is initialized as a side effect of importing it (`Navbar.jsx` and `components/Language/Language.jsx` do). It is not imported in `main.jsx`. The header's EN/FR switch is the only language control (the footer no longer has flags; `components/Language` is unused); `i18n.jsx` keeps `<html lang>` in sync. The choice is not persisted.

## SEO

- `baseURL` in `utils/index.jsx` is `https://www.essijunior.com`. Every canonical, `og:url`, sitemap and robots.txt URL uses `www`. Don't reintroduce the bare domain: it redirects, which makes a canonical pointing at it a mixed signal.
- `components/SEO/SEO.jsx` (react-helmet-async) sets title, description, author, canonical, Open Graph, Twitter and JSON-LD. Props: `title` (≤60 chars, "Topic – Essi Junior, …"), `description` (150–160 chars, ends with a call to action), `name`, `type` (`website` | `profile` | `article`), `link` (absolute), optional `image` (defaults to `ogImage`, the 1200×630 `public/og-image.jpg`), `imageAlt`, `breadcrumb` (emits a `BreadcrumbList`), `jsonLd` (one extra schema object). JSON-LD is serialized with `<` escaped. Every routed page, `/contact` included, renders one `<SEO>`.
- `index.html` holds the fallback tags non-JS crawlers see. Each one has `data-rh="true"` so Helmet replaces it in the browser instead of adding a duplicate. Keep that attribute on any static tag that Helmet also sets. There is deliberately no canonical in `index.html`, because it is served for every route.
- `index.html` also holds the site-wide `Person` + `WebSite` JSON-LD (`@id` `${baseURL}/#person`), **without** `data-rh`, so Helmet leaves it alone. Home adds a `ProfilePage` pointing at that `@id`.
- Headings: one `<h1>` per page. On home it is the hero name (`Typography as="h1"`). Every other page opens with `PageHeadline`, whose `h1` holds the statement plus the page name in a visually hidden prefix. Section titles are `h2` (the first `/projects` track title included).
- `public/llms.txt` is a plain-text summary of bio, skills, experience, projects and links for AI tools. `public/robots.txt` explicitly allows the AI crawlers.
- The same facts (job title, skills, experience, social links, email) now live in the app, the `index.html` JSON-LD and `llms.txt`. Update all three when they change.

## Theming

`App.jsx` holds `theme` state, which starts as `darkTheme`; `toggleTheme` is passed down to the header's theme button. The choice is saved in `localStorage` (`ej-theme`) and restored on the next visit; with nothing saved it starts dark (it ignores `prefers-color-scheme`). The head script in `index.html` sets `<html data-theme>` from the same key before React runs.

Theme values come in two kinds. Mixing them up is the usual bug:
- **Raw colors**, used in `style={{}}`: `theme.colors.{bg,text,navbar,navbarText,grey}`, `theme.experience.{cardBackground,cardText,cardDot,cardHeadingText}`.
- **Class names**, used in `className`: `theme.hero.gradient` (`black-gradient` / `primary-gradient`), `theme.hero.glass`, `theme.experience.{skillDot,links}`, `theme.skills.divider`, `theme.global.{subHeading,headingBox}`.

Branch on `theme.tag === 'light' | 'dark'` for one-off differences, which is the existing pattern. When you add a new themed value, add it to **both** theme objects with the same kind (color or class). Tailwind only generates classes it can see as literal strings, so a class you put in `theme.js` must appear in full there. `tailwind.config.js` scans `./src/**/*.{js,jsx}`, so it does.

## Visual language (current)

Keep new UI consistent with this unless asked to redesign. Style new components with Tailwind classes, not new CSS files (the owner asked for this). Theme-dependent colours go in CSS variables set inline (see `Faq.jsx`, `ProjectTrack/tones.js`), and state goes through `group-*`/`aria-*` variants. CSS is only for third-party internals (`ResumeViewer/resumeViewer.css` styles the PDF library's `.rpv-core__*`) and global rules in `index.css`. Watch out for `index.css`'s global `a:hover { color: var(--primary) }`: it beats a single class, so give links their own `hover:text-…`.
- Brand: the logo kit and its rules are in `public/essi-junior-logo/` (read `essi-junior-logo-guide.pdf`). The navbar and loader use `logo-on-dark.svg` / `logo-on-light.svg` via `src/assets/logo/index.js`; keep the logo at least 30 px high.
- Colors follow the logo: Essi blue `#2566E8` (`primary`), yellow `#FFDD4A` (`secondary`, guide v1.1; it replaced cyan), navy `#0D1224` (`navy`, dark background), deeper navy `#080B17` (menu panel), light background `#F5F6F7`, and the guide's blue shades 50–900 (`#EEF3FD`, `#D8E3FB`, `#ACC5F6`, `#81A6F2`, `#5185ED`, `#2055C1`, `#1B4396`, `#16306B`, `#111F43`). `tertiary #fbb863` (amber) stays for status and syntax accents (ping dots, stars, code strings), and `red #de3e39` / `green #078a65` still override Tailwind's palettes.
- `primary`/`secondary` are theme-aware CSS variables (`src/index.css`): `App.jsx` sets `<html data-theme>`, and in the light theme `secondary` becomes blue 400 `#5185ED`, because the guide forbids yellow on white (1.3:1). Tailwind reads the `--primary-rgb`/`--secondary-rgb` channels, so `bg-primary/30` works; plain CSS uses `var(--primary)`. Components that are dark in both themes (`GlowCard`, the contact form panel) use a fixed `#FFDD4A` instead. White text needs blue 500 or darker.
- Type: Plus Jakarta Sans for body (`font-plus_jakarta_sans`), Space Mono for headings and "code" UI (`font-space_mono`). Both load from Google Fonts in `index.html`. All `h1`–`h6` are Space Mono globally.
- Page openings (all pages but Home): `components/Headings/PageHeadline.jsx`. A statement headline (`ph_<page>` keys; `\n` marks line breaks, so check both languages at 1440 px for a lone word) at up to 132 px whose lines rise in on load. `align="end"` sets it flush right, `"start"` on the left; the pages alternate in menu order. The page name is in a visually hidden prefix of the `h1`. Its keyframe (`ph-rise`) lives in `tailwind.config.js`.
- Section headings: `components/Headings/Primary.jsx` (big centered title + italic subtitle; `once` = animate on mount, not in view; `level="h1"` is no longer used by any page, default `h2` for sections; it adds `font-plus_jakarta_sans` so the heading keeps its non-Space-Mono look) and `Secondary.jsx` (pill label between two lines). Usually paired with `Overlays/PrimaryHeadingOverlay` (blurred blue-200 blob), `LineOverlay` and `SecondaryHeadingOverlay`.
- Signature motif: the "code editor card": a window with macOS dots (`components/WindowDots`), a title bar (a file name or the project name) and syntax-coloured spans. Used in `AboutObjectSnippet` (/about), `ProjectsCard` (home) and `ResumeViewer` (/resume, whose sheet sits on a grey "desk", `--code-desk`, like GitHub's file viewer; its PDF-library overrides in `resumeViewer.css` read the same variables). It follows the theme with GitHub's Primer syntax colours: GitHub Light in the light theme, GitHub Dark in the dark one. The colours are CSS variables from `components/codeTheme.js` (`codeTheme(tag)`, set inline on the card), and the parts use the class strings in its `CODE` object (`CODE.kw`, `CODE.str`…). Only the dark one is `data-cursor-dark`.
- `Button` is a large circular "magnetic" button (follows the cursor with a spring) in solid Essi blue (the owner doesn't want gradients on buttons; callers can pass `bg`). It renders a `<button>`, so wrap it in `<Link>` or `<a>` for navigation, as Hero and About do.
- `GlowCard` adds a conic-gradient border glow that follows the pointer. Each instance needs a **unique `identifier`**, because it queries the DOM by class.
- Breakpoints: Tailwind defaults plus `xs: 450px` and `web: 990px`. JS breakpoints via MUI `useMediaQuery` are inconsistent (700, 990px).
- Header (`layouts/Navbar`): fixed and transparent, logo left; EN/FR switch, theme button and a two-line burger right. It hides while scrolling down, returns on the way up, and gets a frosted band once scrolled. Over an element marked `data-header-dark` (the hero in both themes, the footer in the dark one) it switches to the light logo and white icons. The burger opens a full-screen menu (`#ej-menu`: yellow lead sheet, navy panel, numbered links with a letter-roll hover) that locks scroll, traps Tab and closes on Escape. Pages make room with top padding (`py-20`, `pt-16`).
- Page loader: a "veil" in `index.html` (static markup, inline CSS and a small inline script, outside `#root` so the prerender keeps it) covers every full page load: the full logo (inlined; its wordmark coloured by the theme), as wide as the line below it, then a line creeping to 42% with "Loading 0–100%". It follows the saved theme through CSS variables on `html[data-theme]`: navy with yellow in the dark theme, `#F5F6F7` with Essi blue in the light one. `utils/veil.js` (`liftVeil()`, called once from `App.jsx`) waits for fonts and on-screen images, completes the line, then pulls the sheet up with a bowed, rimmed edge while `#root` rises 16vh. Reduced motion fades it; a 9 s failsafe removes it if the app never starts. While it is down, `html.ej-hold` is set: entry animations that run on mount must pause under it (`[.ej-hold_&]:[animation-play-state:paused]`, as `PageHeadline` does). Its "Loading" word is static English (i18n isn't loaded yet). After the lift, every page's code is prefetched (`preloadAllRoutes`), so the Suspense fallback `PageLoader` (same look and theming, no percentage) is rarely seen.
- Cursor (`components/Cursor`): a dot with a canvas trail. The ring opens over anything clickable; `data-cursor-icon="home|user|chat|case|grid|doc"` shows an icon disc (menu links), `data-cursor-label="…"` a text disc (project screenshots on `/projects`), `data-cursor-drag="on"` side arrows (the globe). Yellow in the dark theme, blue in the light one, and yellow inside `data-cursor-dark` areas (the hero, the contact section, the dark footer, the menu, code cards in the dark theme). Add `data-cursor-dark` to any new area that is dark or blue in both themes.

## Gotchas

- `ContactBloc` is the contact section's sheet, the same on home and `/contact`: flat navy (dark theme) or Essi blue (light), with the hero's dotted column rules behind it on the same grid (`--cb-*` vars; `data-header-dark` and `data-cursor-dark` in both themes). No gradient and no star field (`StarsCanvas` is now unused). `components/Contact` (the form) uses `useLocation()`: on home it shows the section's `h2`, on `/contact` the page headline comes first. The form is styled like the header menu (navy `#080B17` panel in both themes over a yellow lead sheet, large fields on hairlines, a letter-roll send button using `components/Letters`, shared with the navbar). It validates on submit (errors under each field, focus moves to the first), and on success shows a confirmation; on an EmailJS failure it says so and offers the email address. Its texts are the `ct_*` keys plus the older `name`/`email`/`message`/`*Err` keys.
- `components/ImageAlbum.jsx` injects a global `<style>` that defines `.gallery`, `.gallery-item` and `.sticky-wrapper`. `containers/About/about.css` also uses `.gallery` (nested, so it currently survives). Prefix new class names to avoid more collisions.
- `/projects` (`components/ProjectTrack`): each `ProjectTrack` section is as tall as the viewport plus its track's overflow; its inner pin is sticky and vertical scroll slides the cards sideways (JS sets the section height and the track transform). A `ProjectChapter` between two tracks overlaps the end of the previous track (negative margin) and sweeps a blue sheet over it; the previous track gets `tail` so it stays pinned during the sweep. Distances are `WIPE`/`HOLD` in `useTrackMode.js`. With reduced motion or a viewport under 520 px tall, everything switches to "free" mode: native swipe rows and static dividers. A description over 300 characters makes the card wide. On short screens `ProjectTrack` sets `--pj-art` to shrink the cards' browser window (down to 110 px) so the cards fit under the heading row with their bottom margin. Cards are text first: number and role (with the "In progress" pill), name, a two-line description (three on screens at least 860 px tall) that takes the card's spare height, then the site in a browser window, the stack on one row (chips that don't fit collapse into a "+N" chip whose tooltip names them) and the links, so titles and windows line up along a row. The window is "inactive" at rest (grey dots, screenshot grayscaled under an Essi-blue `mix-blend-color` tint) and "active" on `group-hover/card` or `group-focus-within/card` (it lifts, its dots light red/amber/green, colour returns, and the capture's `object-position` slides top to bottom like scrolling the site). The inactive look sits behind `[@media(hover:hover)]:`, so touch screens always see the active one. These classes are written out in full on purpose: Tailwind can't see classes built at runtime. `mockup`/`preferImage` images are shown whole in the window and only rise a little. "Read more" folds the window down to its title bar. Tool icons show their name on hover. Track colours per theme are CSS variables from `tones.js` (the window's are `--pj-chrome`, `--pj-dot`, `--pj-tint`, `--pj-art-bg`), set inline on each track and chapter and read by the Tailwind classes; `pj-card`, `is-open` and `pj-art` are class hooks for `fit()`, not styles. `ProjectTile` (on `/projects`) and `ProjectsCard` (code card, home) are different components.
- The site is client-rendered only (no prerender/SSR). Crawlers that don't run JS, including most AI crawlers, see only `index.html`'s static head and an empty `#root`.
- `public/sitemap.xml` and `public/llms.txt` carry hand-written dates (`lastmod`, "Last updated"). Bump them when content changes.
- The deploy workflow passes no `VITE_*` env vars to `npm run build`. Unless they're provided some other way, the production contact form builds with undefined EmailJS ids. Check this before debugging "contact form doesn't send" anywhere other than in code.
- A full build emits a >500 kB chunk warning (three/MUI/pdf). This is expected.
- `src/assets/utilities/hero.svg` and the `hero-pattern` Tailwind entry are unused since the hero redesign (`hero.css` was deleted).
- Hero (`containers/Hero/Hero.jsx`): a poster in Tailwind only. Five columns with dotted rules, services at their feet (`hr_s1`–`hr_s4`), vertical years. Beside the `h1`, above the Contact link, a `Road` shows Essi's path (`hr_road_*`): "Software engineer" (today) to "AI engineer" (in progress). The covered stretch is solid, the road ahead dotted, and a yellow pulsing marker sits at `ROAD_AT` (62%). The solid stretch draws in once (`hr-road`, then `hr-pop` for the marker; both pause under `ej-hold` and are skipped under reduced motion). It sits beside the headline when there's room (EN at ≥1280 px) and wraps below it otherwise. In the middle sits small print (`hr_note`) under a draggable polaroid of Essi (framer-motion `drag`; a press or Enter moves it aside, `aria-pressed`). A heavy rule follows, then the `h1` in two lines (`hr_l1`, `hr_l2`; line 1 holds the name) and a yellow letter-roll Contact link. Colours are the `--hr-*` vars in `TONES`: navy in the dark theme, Essi blue in the light one. Mount animations (`hr-drop`, `ph-rise`) pause under `ej-hold`.
- Footer (`layouts/Footer.jsx`): a themed sheet (the `--ft-*` vars in `TONES`). The dark theme is deep navy `#080B17` with white text, yellow accents and a yellow tab, and sets `data-cursor-dark`/`data-header-dark`. The light theme is blue 100 `#D8E3FB` with navy text, blue 600 accents, a navy tab and an Essi-blue wordmark. The heavy rule carries the tab with the icon, which is the back-to-top button (via `useLenis`). Below it, three dotted columns: email and phone, then `ft_line`, which decodes from code glyphs when it comes into view (static under reduced motion). Under a dotted rule sit ©, the bracketed `navlinks` and the socials. The giant "Essi Junior" wordmark is cropped by the bottom edge.

## Known issues / unused code

- `npm run lint` fails with 15 errors (`--max-warnings 0`): 9 `no-unused-vars`, 5 `react/prop-types` (on `SecondaryHeading`, `FloatingCard`, `PingIndicator`, `GlowCard` extra props…) and 1 `no-undef` for `__dirname` in `vite.config.js` (ESLint env lacks `node`; Vite itself handles it). Don't add new lint errors. Fix the existing ones only if asked.
- Unused exports and assets you may delete if a task touches them: `services`, the commented-out graphic-designer entries in `experiences` / `experiences_tech`, `capitalise`, `defaultLottieOptions`, `fadeIn`, `zoomIn`, `textVariants`, `cardHoverVariants`, the `recho` / `eCommerce` / `realEstate` images, and `wave_light.svg`.
- Accessibility gaps: there is no reduced-motion handling except inside `ImageAlbum`. Fix these in any component you're already changing.
